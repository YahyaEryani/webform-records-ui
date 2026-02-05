import { useId, useMemo, useState } from "react";
import "./NewRequestForm.css";

export type NewRequestPayload = {
  requestingDept: string;
  destinationEntity: string;
  purpose: string;

  attachmentName?: string;
  attachmentFileName?: string;

  fullName?: string;

  startDate: string;
  endDate: string;
  days: number;

  estimatedCost: string; // keep as string for now (UI)
  requestType: "موظف" | "غير موظف";
  hosting: "توجد استضافة" | "لا توجد استضافة";

  inviteFileName?: string;

  notes?: string;
};

type Props = {
  onCancel: () => void;
  onSubmit: (payload: NewRequestPayload) => void;
};

type Errors = Partial<Record<keyof NewRequestPayload, string>>;

const INITIAL_FORM: NewRequestPayload = {
  requestingDept: "",
  destinationEntity: "",
  purpose: "",
  attachmentName: "",
  attachmentFileName: "",
  fullName: "",
  startDate: "",
  endDate: "",
  days: 1,
  estimatedCost: "",
  requestType: "موظف",
  hosting: "لا توجد استضافة",
  inviteFileName: "",
  notes: "",
};

const NO_FILE = "No file chosen";

// Currency: digits + optional dot + up to 2 decimals
const CURRENCY_RE = /^\d*\.?\d{0,2}$/;

export default function NewRequestForm({ onCancel, onSubmit }: Props) {
  const uid = useId();

  const [form, setForm] = useState<NewRequestPayload>(INITIAL_FORM);
  const [errors, setErrors] = useState<Errors>({});

  // Derived days (optional UX): if dates are both present and valid
  const derivedDays = useMemo(() => {
    if (!form.startDate || !form.endDate) return null;

    const s = new Date(form.startDate);
    const e = new Date(form.endDate);

    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;

    const d = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return d > 0 ? d : null;
  }, [form.startDate, form.endDate]);

  function update<K extends keyof NewRequestPayload>(key: K, value: NewRequestPayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined })); // clear field error on edit
  }

  function validate(): Errors {
    const e: Errors = {};

    // Required text fields
    if (!form.requestingDept.trim()) e.requestingDept = "مطلوب";
    if (!form.destinationEntity.trim()) e.destinationEntity = "مطلوب";
    if (!form.purpose.trim()) e.purpose = "مطلوب";

    // Required dates
    if (!form.startDate) e.startDate = "مطلوب";
    if (!form.endDate) e.endDate = "مطلوب";

    // Days validation
    const daysVal = Number(form.days);
    if (!Number.isFinite(daysVal) || daysVal <= 0) e.days = "أدخل رقم أكبر من صفر";

    // Date consistency
    if (form.startDate && form.endDate) {
      const s = new Date(form.startDate);
      const ed = new Date(form.endDate);
      if (s.getTime() > ed.getTime()) e.endDate = "تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء";
    }

    // Required currency field
    if (!String(form.estimatedCost).trim()) e.estimatedCost = "مطلوب";

    // Required invitation file
    if (!form.inviteFileName || form.inviteFileName === NO_FILE) {
      e.inviteFileName = "يرجى إرفاق ملف الدعوة";
    }

    return e;
  }

  function handleSubmit() {
    const e = validate();
    const hasErrors = Object.values(e).some(Boolean);

    if (hasErrors) {
      setErrors(e);
      return;
    }

    // Prefer derived days if available
    const safeDays = derivedDays ?? Number(form.days);
    onSubmit({ ...form, days: safeDays });
  }

  return (
    <form
      className="reqForm"
      dir="rtl"
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        handleSubmit();
      }}
    >
      {/* Row 1: requesting dept + destination */}
      <div className="reqForm__row reqForm__row--top reqRowBorderless">
        <div className="reqField">
          <label className="reqLabel">
            الإدارة الطالبة <span className="reqAsterisk">*</span>
          </label>

          <div className="reqSelectWrap">
            <select
              className={`reqControl reqSelect ${errors.requestingDept ? "reqControl--error" : ""}`}
              value={form.requestingDept}
              onChange={(e) => update("requestingDept", e.target.value)}
            >
              <option value="" disabled>
                اختر الإدارة
              </option>
              <option value="إدارة العلاقات العامة والاتصال">إدارة العلاقات العامة والاتصال</option>
              <option value="إدارة الموارد البشرية">إدارة الموارد البشرية</option>
              <option value="إدارة الشؤون المالية">إدارة الشؤون المالية</option>
            </select>
            <span className="reqSelectChevron" aria-hidden="true">
              ▾
            </span>
          </div>

          {errors.requestingDept && <div className="reqError">{errors.requestingDept}</div>}
        </div>

        <div className="reqField">
          <label className="reqLabel">
            الجهة الموفد إليها <span className="reqAsterisk">*</span>
          </label>

          <input
            className={`reqControl ${errors.destinationEntity ? "reqControl--error" : ""}`}
            value={form.destinationEntity}
            onChange={(e) => update("destinationEntity", e.target.value)}
          />

          {errors.destinationEntity && <div className="reqError">{errors.destinationEntity}</div>}
        </div>
      </div>

      {/* Purpose */}
      <div className="reqForm__row reqRowBorderless">
        <div className="reqField">
          <label className="reqLabel">
            الغرض من المهمة الرسمية <span className="reqAsterisk">*</span>
          </label>

          <textarea
            className={`reqControl reqTextarea ${errors.purpose ? "reqControl--error" : ""}`}
            rows={4}
            value={form.purpose}
            onChange={(e) => update("purpose", e.target.value)}
          />

          {errors.purpose && <div className="reqError">{errors.purpose}</div>}
        </div>
      </div>

      {/* Attachment row */}
      <div className="reqForm__row reqForm__row--attachTop reqRowBorderless">
        <div className="reqField">
          <input
            className="reqControl"
            placeholder="الاسم الثلاثي الكامل"
            value={form.fullName || ""}
            onChange={(e) => update("fullName", e.target.value)}
          />
        </div>

        <div className="reqField">
          <div style={{ marginTop: 8 }}>
            <FilePicker
              inputId={`${uid}-file1`}
              fileName={form.attachmentFileName || NO_FILE}
              onFileName={(n) => update("attachmentFileName", n)}
            />
          </div>
        </div>
      </div>

      {/* Add item button (UI-only) */}
      <div className="reqForm__row reqForm__row--actionsInline">
        <button className="reqBtn reqBtn--add" type="button">
          <span className="reqBtn__plus" aria-hidden="true">
            ＋
          </span>
          إضافة اسم
        </button>
      </div>

      {/* Dates + days row (bordered) */}
      <div className="reqForm__row reqForm__row--3">
        <div className="reqField">
          <label className="reqLabel">
            عدد أيام المهمة (غير شامل أيام السفر) <span className="reqAsterisk">*</span>
          </label>

          <input
            className={`reqControl ${errors.days ? "reqControl--error" : ""}`}
            inputMode="numeric"
            value={String(derivedDays ?? form.days)}
            onChange={(e) => update("days", Number(e.target.value || 0))}
          />

          {derivedDays !== null && <div className="reqHint">تم احتساب الأيام تلقائيًا من التواريخ</div>}
          {errors.days && <div className="reqError">{errors.days}</div>}
        </div>

        <div className="reqField">
          <label className="reqLabel">
            تاريخ بدء المهمة الرسمية <span className="reqAsterisk">*</span>
          </label>

          <input
            className={`reqControl ${errors.startDate ? "reqControl--error" : ""}`}
            type="date"
            value={form.startDate}
            onChange={(e) => update("startDate", e.target.value)}
          />

          {errors.startDate && <div className="reqError">{errors.startDate}</div>}
        </div>

        <div className="reqField">
          <label className="reqLabel">
            تاريخ انتهاء المهمة الرسمية <span className="reqAsterisk">*</span>
          </label>

          <input
            className={`reqControl ${errors.endDate ? "reqControl--error" : ""}`}
            type="date"
            value={form.endDate}
            onChange={(e) => update("endDate", e.target.value)}
          />

          {errors.endDate && <div className="reqError">{errors.endDate}</div>}
        </div>
      </div>

      {/* Cost + radios (borderless) */}
      <div className="reqForm__row reqForm__row--3 reqForm__row--radios reqRowBorderless">
        <div className="reqField">
          <label className="reqLabel">
            القيمة التقديرية <span className="reqAsterisk">*</span>
          </label>

          <div className={`reqMoneyField ${errors.estimatedCost ? "reqMoneyField--error" : ""}`}>
            <div className="reqMoneyField__suffix" aria-hidden="true">
              QAR
            </div>

            <input
              className="reqMoneyField__input"
              inputMode="decimal"
              placeholder="0.00"
              value={form.estimatedCost}
              onChange={(e) => {
                const raw = e.target.value;
                if (CURRENCY_RE.test(raw)) update("estimatedCost", raw);
              }}
            />
          </div>

          {errors.estimatedCost && <div className="reqError">{errors.estimatedCost}</div>}
        </div>

        <fieldset className="reqField reqFieldset">
          <legend className="reqLabel">
            نوع الطلب <span className="reqAsterisk">*</span>
          </legend>

          <div className="reqRadioRow">
            <label className="reqRadio">
              <input
                className="reqRadio__input"
                name={`${uid}-requestType`}
                type="radio"
                checked={form.requestType === "موظف"}
                onChange={() => update("requestType", "موظف")}
              />
              <span className="reqRadio__ui" aria-hidden="true" />
              <span className="reqRadio__text">موظف</span>
            </label>

            <label className="reqRadio">
              <input
                className="reqRadio__input"
                name={`${uid}-requestType`}
                type="radio"
                checked={form.requestType === "غير موظف"}
                onChange={() => update("requestType", "غير موظف")}
              />
              <span className="reqRadio__ui" aria-hidden="true" />
              <span className="reqRadio__text">غير موظف</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="reqField reqFieldset">
          <legend className="reqLabel">
            الاستضافة من قبل جهة الإيفاد <span className="reqAsterisk">*</span>
          </legend>

          <div className="reqRadioRow">
            <label className="reqRadio">
              <input
                className="reqRadio__input"
                name={`${uid}-hosting`}
                type="radio"
                checked={form.hosting === "لا توجد استضافة"}
                onChange={() => update("hosting", "لا توجد استضافة")}
              />
              <span className="reqRadio__ui" aria-hidden="true" />
              <span className="reqRadio__text">لا توجد استضافة</span>
            </label>

            <label className="reqRadio">
              <input
                className="reqRadio__input"
                name={`${uid}-hosting`}
                type="radio"
                checked={form.hosting === "توجد استضافة"}
                onChange={() => update("hosting", "توجد استضافة")}
              />
              <span className="reqRadio__ui" aria-hidden="true" />
              <span className="reqRadio__text">توجد استضافة</span>
            </label>
          </div>
        </fieldset>
      </div>

      {/* Invite file (borderless) */}
      <div className="reqForm__row reqRowBorderless">
        <div className="reqField">
          <label className="reqLabel">
            كتاب دعوة المشاركة <span className="reqAsterisk">*</span>
          </label>

          <div className={`reqAttachBottom ${errors.inviteFileName ? "reqFile--error" : ""}`}>
            <FilePicker
              inputId={`${uid}-file2`}
              fileName={form.inviteFileName || NO_FILE}
              onFileName={(n) => update("inviteFileName", n)}
            />

            {errors.inviteFileName && <div className="reqError">{errors.inviteFileName}</div>}
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="reqForm__footer">
        <button className="reqBtn reqBtn--primary" type="submit">
          حفظ
        </button>
        <button className="reqBtn reqBtn--secondary" type="button" onClick={onCancel}>
          إلغاء
        </button>
      </div>
    </form>
  );
}

function FilePicker({
  inputId,
  fileName,
  onFileName,
}: {
  inputId: string;
  fileName: string;
  onFileName: (name: string) => void;
}) {
  return (
    <div className="reqFile">
      <input
        id={inputId}
        className="reqFile__input"
        type="file"
        onChange={(e) => {
          const f = e.target.files?.[0];
          onFileName(f ? f.name : NO_FILE);
        }}
      />

      <label className="reqFile__btn" htmlFor={inputId}>
        Choose File
      </label>

      <div className="reqFile__name">{fileName}</div>
    </div>
  );
}