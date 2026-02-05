import { useState } from "react";

import Header from "./layout/Header/Header";
import Footer from "./layout/Footer/Footer";
import Modal from "./layout/Modal/Modal";
import RecordsTable, { type RecordRow } from "./layout/RecordsTable/RecordsTable";
import NewRequestForm, { type NewRequestPayload } from "./layout/NewRequestForm/NewRequestForm";

export default function App() {
  // UI state
  const [isNewOpen, setIsNewOpen] = useState(false);

  // Records state (in-memory)
  const [rows, setRows] = useState<RecordRow[]>([]);

  // Table UI state
  const [searchValue, setSearchValue] = useState("");
  const [statusValue, setStatusValue] = useState("all");

  function openNewRequestModal() {
    setIsNewOpen(true);
  }

  function closeNewRequestModal() {
    setIsNewOpen(false);
  }

  function handleCreate(payload: NewRequestPayload) {
    // Keep submittedAt as an ISO string so RecordsTable can format it to dd-mm-yyyy
    const submittedAt = formatIsoDate(new Date());

    setRows((prev) => {
      const nextId = prev.length + 1;

      const newRow: RecordRow = {
        id: nextId,
        requestTitle: payload.requestingDept, // table column "الإدارة الطالبة"
        destinationEntity: payload.destinationEntity,
        startDate: payload.startDate,
        endDate: payload.endDate,
        days: payload.days,

        // per your requirement: assume these are "-"
        notes: "-",
        status: "-",

        submittedAt,
      };

      return [newRow, ...prev];
    });

    closeNewRequestModal();
  }

  return (
    <div className="appShell">
      <Header userNameAr="اسم المستخدم" />

      <main className="appMain">
        <RecordsTable
          titleAr="إيفاد موظف في مهمة رسمية"
          rows={rows}
          onNewRequest={openNewRequestModal}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          statusValue={statusValue}
          onStatusChange={setStatusValue}
        />
      </main>

      <Footer year={2026} />

      <Modal
        isOpen={isNewOpen}
        titleAr="إيفاد موظف في مهمة رسمية"
        onClose={closeNewRequestModal}
      >
        <NewRequestForm onCancel={closeNewRequestModal} onSubmit={handleCreate} />
      </Modal>
    </div>
  );
}

/**
 * Returns "yyyy-mm-dd" (ISO-like) string.
 * Keeping this format makes parsing/formatting in RecordsTable predictable.
 */
function formatIsoDate(d: Date): string {
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}