import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { finalize } from 'rxjs';

import {
  MastersService,
  Master,
  Detail,
  CreateMasterDto,
  UpdateMasterDto,
  CreateDetailDto,
  UpdateDetailDto,
} from '../api';

@Injectable({ providedIn: 'root' })
export class MastersStore {
  private readonly api = inject(MastersService);
  private readonly messages = inject(MessageService);

  private readonly _masters = signal<Master[]>([]);
  private readonly _current = signal<Master | null>(null);
  private readonly _loadingList = signal(false);
  private readonly _loadingDetail = signal(false);
  private readonly _saving = signal(false);

  readonly masters = this._masters.asReadonly();
  readonly current = this._current.asReadonly();
  readonly loadingList = this._loadingList.asReadonly();
  readonly loadingDetail = this._loadingDetail.asReadonly();
  readonly saving = this._saving.asReadonly();

  readonly selectedId = computed(() => this._current()?.id ?? null);
  readonly details = computed<Detail[]>(() => this._current()?.details ?? []);
  readonly currentAmount = computed(() => this._current()?.amount ?? 0);

  loadMasters(): void {
    this._loadingList.set(true);
    this.api
      .listMasters()
      .pipe(finalize(() => this._loadingList.set(false)))
      .subscribe({
        next: (docs) => {
          this._masters.set(docs);
          // Keep the current selection in sync with the refreshed list.
          const currentId = this.selectedId();
          if (currentId != null && !docs.some((d) => d.id === currentId)) {
            this._current.set(null);
          }
        },
        error: (err) => this.handleError(err, 'Не удалось загрузить документы'),
      });
  }

  selectMaster(id: number): void {
    if (this.selectedId() === id) {
      return;
    }
    this._loadingDetail.set(true);
    this.api
      .getMaster(id)
      .pipe(finalize(() => this._loadingDetail.set(false)))
      .subscribe({
        next: (doc) => this._current.set(doc),
        error: (err) => this.handleError(err, 'Не удалось загрузить документ'),
      });
  }

  clearSelection(): void {
    this._current.set(null);
  }

  createMaster(dto: CreateMasterDto, onSuccess?: () => void): void {
    this._saving.set(true);
    this.api
      .createMaster(dto)
      .pipe(finalize(() => this._saving.set(false)))
      .subscribe({
        next: (doc) => {
          this._masters.update((list) => [doc, ...list]);
          this._current.set(doc);
          this.success(`Документ «${doc.number}» создан`);
          onSuccess?.();
        },
        error: (err) => this.handleError(err, 'Не удалось создать документ'),
      });
  }

  updateMaster(id: number, dto: UpdateMasterDto, onSuccess?: () => void): void {
    this._saving.set(true);
    this.api
      .updateMaster(id, dto)
      .pipe(finalize(() => this._saving.set(false)))
      .subscribe({
        next: (doc) => {
          this.replaceInList(doc);
          if (this.selectedId() === id) {
            this._current.set(doc);
          }
          this.success(`Документ «${doc.number}» сохранён`);
          onSuccess?.();
        },
        error: (err) => this.handleError(err, 'Не удалось сохранить документ'),
      });
  }

  deleteMaster(id: number): void {
    this.api.deleteMaster(id).subscribe({
      next: () => {
        this._masters.update((list) => list.filter((d) => d.id !== id));
        if (this.selectedId() === id) {
          this._current.set(null);
        }
        this.success('Документ удалён');
      },
      error: (err) => this.handleError(err, 'Не удалось удалить документ'),
    });
  }

  addDetail(
    masterId: number,
    dto: CreateDetailDto,
    onSuccess?: () => void,
  ): void {
    this._saving.set(true);
    this.api
      .addDetail(masterId, dto)
      .pipe(finalize(() => this._saving.set(false)))
      .subscribe({
        next: (doc) => {
          this.applyUpdatedMaster(doc);
          this.success(`Спецификация «${dto.name}» добавлена`);
          onSuccess?.();
        },
        error: (err) =>
          this.handleError(err, 'Не удалось добавить спецификацию'),
      });
  }

  updateDetail(
    masterId: number,
    specId: number,
    dto: UpdateDetailDto,
    onSuccess?: () => void,
  ): void {
    this._saving.set(true);
    this.api
      .updateDetail(masterId, specId, dto)
      .pipe(finalize(() => this._saving.set(false)))
      .subscribe({
        next: (doc) => {
          this.applyUpdatedMaster(doc);
          this.success('Спецификация сохранена');
          onSuccess?.();
        },
        error: (err) =>
          this.handleError(err, 'Не удалось сохранить спецификацию'),
      });
  }

  deleteDetail(masterId: number, specId: number): void {
    this.api.deleteDetail(masterId, specId).subscribe({
      next: (doc) => {
        this.applyUpdatedMaster(doc);
        this.success('Спецификация удалена');
      },
      error: (err) => this.handleError(err, 'Не удалось удалить спецификацию'),
    });
  }

  private applyUpdatedMaster(doc: Master): void {
    this._current.set(doc);
    this.replaceInList(doc);
  }

  private replaceInList(doc: Master): void {
    this._masters.update((list) =>
      list.map((d) => (d.id === doc.id ? { ...d, ...doc } : d)),
    );
  }

  private success(detail: string): void {
    this.messages.add({ severity: 'success', summary: 'Готово', detail });
  }

  private handleError(err: unknown, fallback: string): void {
    let detail = fallback;
    if (err instanceof HttpErrorResponse) {
      const body = err.error;
      const serverMessage = Array.isArray(body?.message)
        ? body.message.join('; ')
        : body?.message;
      if (serverMessage) {
        detail = serverMessage;
      }
    }
    const isConflict = err instanceof HttpErrorResponse && err.status === 409;
    this.messages.add({
      severity: isConflict ? 'warn' : 'error',
      summary: isConflict ? 'Нарушена уникальность' : 'Ошибка',
      detail,
      life: 6000,
    });
  }
}
