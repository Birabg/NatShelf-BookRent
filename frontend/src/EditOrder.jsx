import { useEffect, useState } from "react";
import { api, todayStr, EDIT_SECONDS } from "./api";

// "Edit order" button, shown for a limited time after booking.
export default function EditOrder({ k, onSaved }) {
  // the screen may hold an old copy, so ask for the latest status
  const [status, setStatus] = useState(k.status);
  useEffect(() => {
    const check = () =>
      api("/bookings/mine")
        .then((all) => setStatus(all.find((o) => o.id === k.id)?.status))
        .catch(() => {});
    check();
    // catches an approval made in another tab
    addEventListener("focus", check);
    addEventListener("storage", check);
    return () => {
      removeEventListener("focus", check);
      removeEventListener("storage", check);
    };
  }, [k.id, k.status]);
  const isOpen = () => Date.now() < k.created_at + EDIT_SECONDS * 1000;
  const [open, setOpen] = useState(isOpen);
  const [f, setF] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setInterval(() => setOpen(isOpen()), 1000);
    return () => clearInterval(t);
  }, [k.created_at, k.status]);

  if (!open || status !== "pending") return null;

  if (!f)
    return (
      <button
        type="button"
        className="btn2 mb-6 w-full"
        onClick={() => {
          setError("");
          setF({
            phone_number: k.phone_number,
            block: k.block,
            dorm_number: k.dorm_number,
            start_date: k.start_date,
            end_date: k.end_date,
          });
        }}
      >
        Edit order
      </button>
    );

  const save = async (e) => {
    e.preventDefault();
    try {
      // copy, so the screen notices the change
      onSaved({ ...(await api(`/bookings/${k.id}`, { method: "PATCH", body: f })) });
      setF(null);
    } catch (x) {
      setError(x.message);
    }
  };
  const field = (name, label, type = "text", min) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        className="input mt-1"
        type={type}
        min={min}
        required
        value={f[name]}
        onChange={(e) => setF({ ...f, [name]: e.target.value })}
      />
    </label>
  );

  return (
    <form onSubmit={save} className="panel mb-6 space-y-3 text-left">
      <h2 className="text-lg">Edit order</h2>
      {field("phone_number", "Phone number", "tel")}
      {field("block", "Block")}
      {field("dorm_number", "Dorm number")}
      {field("start_date", "Start date", "date", todayStr())}
      {field("end_date", "Return date", "date", f.start_date)}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button className="btn">Save changes</button>
        <button type="button" className="btn2" onClick={() => setF(null)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
