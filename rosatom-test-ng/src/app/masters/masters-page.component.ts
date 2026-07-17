import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';

import { MastersStore } from './masters.store';
import { Master, Detail } from '../api';

@Component({
  selector: 'app-masters-page',
  imports: [
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    ToolbarModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    DatePickerModule,
    TagModule,
    TooltipModule,
    CardModule,
  ],
  templateUrl: './masters-page.component.html',
  styleUrl: './masters-page.component.scss',
})
export class MastersPageComponent implements OnInit {
  readonly store = inject(MastersStore);
  private readonly fb = inject(FormBuilder);
  private readonly confirm = inject(ConfirmationService);

  readonly selectedRow = computed<Master | null>(() => {
    const id = this.store.selectedId();
    if (id == null) {
      return null;
    }
    return this.store.masters().find((d) => d.id === id) ?? null;
  });

  readonly docDialogVisible = signal(false);
  readonly editingDocId = signal<number | null>(null);
  readonly docForm = this.fb.group({
    number: ['', [Validators.required, Validators.maxLength(64)]],
    date: [new Date() as Date | null, Validators.required],
    note: ['' as string | null, Validators.maxLength(1000)],
  });

  readonly specDialogVisible = signal(false);
  readonly editingSpecId = signal<number | null>(null);
  readonly specForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    amount: [0 as number | null, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.store.loadMasters();
  }

  onSelectMaster(master: Master | Master[] | undefined): void {
    if (master && !Array.isArray(master)) this.store.selectMaster(master.id);
  }

  openCreateMaster(): void {
    this.editingDocId.set(null);
    this.docForm.reset({ number: '', date: new Date(), note: '' });
    this.docDialogVisible.set(true);
  }

  openEditMaster(master: Master, event?: Event): void {
    event?.stopPropagation();
    this.editingDocId.set(master.id);
    this.docForm.reset({
      number: master.number,
      date: this.parseDate(master.date),
      note: master.note ?? '',
    });
    this.docDialogVisible.set(true);
  }

  saveMaster(): void {
    if (this.docForm.invalid) {
      this.docForm.markAllAsTouched();

      return;
    }
    const raw = this.docForm.getRawValue();
    const payload = {
      number: raw.number!.trim(),
      date: this.toIsoDate(raw.date!),
      note: raw.note?.trim() ? raw.note.trim() : undefined,
    };
    const close = () => this.docDialogVisible.set(false);
    const id = this.editingDocId();
    if (id == null) {
      this.store.createMaster(payload, close);
    } else {
      this.store.updateMaster(id, payload, close);
    }
  }

  confirmDeleteMaster(master: Master, event: Event): void {
    event.stopPropagation();
    this.confirm.confirm({
      target: event.target as EventTarget,
      header: 'Удаление документа',
      message: `Удалить документ «${master.number}» вместе со спецификациями?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Удалить',
      rejectLabel: 'Отмена',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.store.deleteMaster(master.id),
    });
  }

  openCreateDetail(): void {
    this.editingSpecId.set(null);
    this.specForm.reset({ name: '', amount: 0 });
    this.specDialogVisible.set(true);
  }

  openEditDetail(spec: Detail): void {
    this.editingSpecId.set(spec.id);
    this.specForm.reset({ name: spec.name, amount: spec.amount });
    this.specDialogVisible.set(true);
  }

  saveDetail(): void {
    const masterId = this.store.selectedId();
    if (masterId == null) {
      return;
    }

    if (this.specForm.invalid) {
      this.specForm.markAllAsTouched();
      return;
    }

    const raw = this.specForm.getRawValue();
    const payload = { name: raw.name!.trim(), amount: raw.amount! };
    const close = () => this.specDialogVisible.set(false);
    const specId = this.editingSpecId();

    if (specId == null) {
      this.store.addDetail(masterId, payload, close);
    } else {
      this.store.updateDetail(masterId, specId, payload, close);
    }
  }

  confirmDeleteDetail(spec: Detail, event: Event): void {
    const masterId = this.store.selectedId();

    if (masterId == null) {
      return;
    }

    this.confirm.confirm({
      target: event.target as EventTarget,
      header: 'Удаление спецификации',
      message: `Удалить спецификацию «${spec.name}»?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Удалить',
      rejectLabel: 'Отмена',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.store.deleteDetail(masterId, spec.id),
    });
  }

  formatMoney(value: number | null | undefined): string {
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value ?? 0);
  }

  formatDate(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    const d = this.parseDate(value);
    return d ? d.toLocaleDateString('ru-RU') : value;
  }

  private parseDate(value: string | null | undefined): Date | null {
    if (!value) {
      return null;
    }

    const d = new Date(value);

    return isNaN(d.getTime()) ? null : d;
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = `${date.getMonth() + 1}`.padStart(2, '0');
    const d = `${date.getDate()}`.padStart(2, '0');

    return `${y}-${m}-${d}`;
  }
}
