import { bookingStatusLabel, type BookingStatus } from '@taybah/shared';

/** Status always pairs colour with its text label. */
const tone: Record<BookingStatus, string> = {
  pending: 'bg-[#FBEBC8] text-[#7A5410]',
  confirmed: 'bg-[#DCEFE3] text-[#1F5A40]',
  waiting_list: 'bg-[#E4E8F4] text-[#33457A]',
  in_progress: 'bg-[#DDEEF2] text-[#1D5866]',
  completed: 'bg-[#E8E4DC] text-[#4F4A3F]',
  cancelled: 'bg-[#F4E1DA] text-[#8A3B22]',
  rejected: 'bg-[#F4E1DA] text-[#8A3B22]',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`inline-flex rounded-full px-3 py-0.5 text-[0.8rem] font-bold whitespace-nowrap ${tone[status]}`}>{bookingStatusLabel[status]}</span>;
}
