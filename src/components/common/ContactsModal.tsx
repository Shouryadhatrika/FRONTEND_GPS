import { Phone, X } from "lucide-react"

interface Contact {
  id: number
  name: string
  role: string
  phone: string
  station: string
}

interface Props {
  onClose: () => void
}

const CONTACTS: Contact[] = [
  {
    id: 1,
    name: "Rajesh Kumar",
    role: "Traffic Commissioner",
    phone: "+91-40-2345-6789",
    station: "Main Police Station",
  },
  { id: 2, name: "Priya Sharma", role: "Deputy Commissioner", phone: "+91-40-2345-6790", station: "Central Zone" },
  { id: 3, name: "Amit Patel", role: "Patrol Officer", phone: "+91-40-2345-6791", station: "North Zone" },
  { id: 4, name: "Deepak Singh", role: "Patrol Officer", phone: "+91-40-2345-6792", station: "South Zone" },
  { id: 5, name: "Neha Verma", role: "Control Room Manager", phone: "+91-40-2345-6793", station: "Control Room" },
  {
    id: 6,
    name: "Support Team",
    role: "Technical Support",
    phone: "+91-40-2345-6800",
    station: "Support Center",
  },
]

export default function ContactsModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="animate-fade-in w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f1a28] max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between sticky top-0 bg-white dark:bg-[#0f1a28] pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Contacts</h3>
            <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">Station and support contacts</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {CONTACTS.map((contact) => (
            <div
              key={contact.id}
              className="rounded-lg border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-900/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{contact.name}</p>
                  <p className="mt-0.5 text-[12px] text-slate-600 dark:text-slate-400">{contact.role}</p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-500">{contact.station}</p>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  className="ml-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563eb]/10 text-[#2563eb] transition hover:bg-[#2563eb]/20 dark:text-[#60a5fa] dark:hover:bg-[#2563eb]/30"
                  aria-label={`Call ${contact.name}`}
                >
                  <Phone size={16} />
                </a>
              </div>
              <p className="mt-2.5 text-[12px] font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full bg-emerald-500" />
                {contact.phone}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
