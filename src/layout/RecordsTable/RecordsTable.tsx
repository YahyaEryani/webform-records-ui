import "./RecordsTable.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";

export type RecordRow = {
  id: string | number;

  // الإدارة الطالبة (what you display in the table under that header)
  requestTitle: string;

  // الوجهة الموفد إليها
  destinationEntity: string;

  startDate: string;
  endDate: string;
  days: number;

  notes?: string;
  status?: string;
  submittedAt?: string;
};

type RecordsTableProps = {
  titleAr: string;
  rows: RecordRow[];

  onNewRequest?: () => void;

  // Controlled search input
  searchValue?: string;
  onSearchChange?: (v: string) => void;

  // (Optional) If you re-enable status filter later
  statusValue?: string;
  onStatusChange?: (v: string) => void;

  pageSize?: number;
};

function formatDisplayDate(iso: string): string {
  if (!iso) return "-";

  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
}

export default function RecordsTable({
  titleAr,
  rows,
  onNewRequest,
  searchValue = "",
  onSearchChange,
  statusValue = "all", // kept for compatibility (even if not used yet)
  onStatusChange,      // kept for compatibility
  pageSize = 10,
}: RecordsTableProps) {
  // Normalize query for filtering (case-insensitive)
  const query = searchValue.trim().toLowerCase();

  // Filter by: الإدارة الطالبة (requestTitle) OR الوجهة (destinationEntity)
  const filteredRows = query
    ? rows.filter((r) => {
        const title = (r.requestTitle || "").toLowerCase();
        const destination = (r.destinationEntity || "").toLowerCase();
        return title.includes(query) || destination.includes(query);
      })
    : rows;

  const isEmpty = filteredRows.length === 0;

  return (
    <section className="records" dir="rtl" aria-label="Records table">
      {/* Top row: title + new request button */}
      <div className="records__top">
        <h2 className="records__title">{titleAr}</h2>

        <button className="records__newButton" type="button" onClick={onNewRequest}>
          طلب جديد
        </button>
      </div>

      <div className="records__card">
        {/* Toolbar */}
        <div className="records__toolbar">
          {/* Search */}
          <label className="records__search" aria-label="البحث">
            <input
              className="records__searchInput"
              type="search"
              placeholder="البحث"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />

            <span className="records__searchIcon" aria-hidden="true">
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </span>
          </label>

          {/* Status filter can be re-added later without changing props */}
          {/* <label className="records__status" aria-label="الحالات">...</label> */}
        </div>

        {/* Table */}
        <div className="records__tableWrap">
          <table className="records__table">
            <thead>
              <tr className="records__headRow">
                <th className="records__th records__th--id">ID</th>
                <th className="records__th">الإدارة الطالبة</th>
                <th className="records__th">تاريخ التقديم</th>
                <th className="records__th">الوجهة الموفد إليها</th>
                <th className="records__th">عدد الأيام</th>
                <th className="records__th">تاريخ البدء</th>
                <th className="records__th">تاريخ الانتهاء</th>
                <th className="records__th">تعليق</th>
                <th className="records__th">الحالة</th>
                <th className="records__th records__th--actions">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {isEmpty ? (
                <tr>
                  <td className="records__emptyState" colSpan={10}>
                    لا يوجد بيانات متاحة في الجدول
                  </td>
                </tr>
              ) : (
                filteredRows.map((r) => (
                  <tr key={String(r.id)} className="records__row">
                    <td className="records__td records__td--id">{r.id}</td>
                    <td className="records__td">{r.requestTitle}</td>

                    <td className="records__td">
                      {r.submittedAt ? formatDisplayDate(r.submittedAt) : "-"}
                    </td>

                    <td className="records__td">{r.destinationEntity}</td>
                    <td className="records__td">{String(r.days)}</td>
                    <td className="records__td">{formatDisplayDate(r.startDate)}</td>
                    <td className="records__td">{formatDisplayDate(r.endDate)}</td>
                    <td className="records__td records__td--muted">{r.notes || "-"}</td>
                    <td className="records__td">{r.status}</td>

                    <td className="records__td records__td--actions">
                      <button className="records__actionsButton" type="button" aria-label="إجراءات">
                        ⋯
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom row */}
        <div className="records__bottom">
          <div className="records__pageSize">
            <span className="records__pageSizeLabel">أظهر</span>
            <span className="records__pageSizeValue">{pageSize}</span>
            <span className="records__pageSizeLabel">طلبات</span>
          </div>

          <div className="records__pager">
            <button className="records__pagerButton" type="button" disabled>
              السابق
            </button>
            <button className="records__pagerButton" type="button" disabled>
              التالي
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}