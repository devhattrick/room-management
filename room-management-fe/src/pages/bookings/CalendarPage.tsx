import { useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { useQuery } from '@tanstack/react-query'
import { Card, Typography, Modal, Grid } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { bookingService } from '@/services/bookingService'
import { Booking, BookingStatus } from '@/types'
import { formatDate } from '@/utils/helpers'
import BookingStatusBadge from '@/components/common/BookingStatusBadge'

const { Title } = Typography
const { useBreakpoint } = Grid

const statusEventColor: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]:     '#faad14',
  [BookingStatus.CONFIRMED]:   '#1677ff',
  [BookingStatus.CANCELLED]:   '#ff4d4f',
  [BookingStatus.NO_SHOW]:     '#8c8c8c',
  [BookingStatus.CHECKED_IN]:  '#52c41a',
  [BookingStatus.CHECKED_OUT]: '#8c8c8c',
}

export default function CalendarPage() {
  const { t } = useTranslation()
  const calendarRef = useRef<FullCalendar>(null)
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const [dateRange, setDateRange] = useState({
    start: dayjs().startOf('month').format('YYYY-MM-DD'),
    end: dayjs().endOf('month').format('YYYY-MM-DD'),
  })
  const [selectedBooking, setSelectedBooking] = useState<Booking | undefined>()

  const { data: bookings = [] } = useQuery({
    queryKey: ['calendar-bookings', dateRange],
    queryFn: () => bookingService.getCalendarBookings(dateRange.start, dateRange.end),
  })

  const events = bookings.map((b) => ({
    id: String(b.id),
    title: isMobile
      ? `${b.room?.roomNumber ?? '?'}`
      : `${b.room?.roomNumber ?? '?'} - ${b.customerName}`,
    start: b.checkInDate,
    end: dayjs(b.checkOutDate).add(1, 'day').format('YYYY-MM-DD'),
    backgroundColor: statusEventColor[b.status],
    borderColor: statusEventColor[b.status],
    extendedProps: { booking: b },
  }))

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('menu.calendar')}</Title>
      </div>

      {/* Legend */}
      <div className="section-card mb-4">
        <div className="flex flex-wrap gap-3">
          {Object.entries(statusEventColor).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
              <span style={{ fontSize: 12 }} className="text-gray-600">
                {t(`bookings.statuses.${status}`)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="section-card" style={{ overflowX: 'auto' }}>
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView={isMobile ? 'dayGridWeek' : 'dayGridMonth'}
          locale="th"
          headerToolbar={isMobile ? {
            left: 'prev,next',
            center: 'title',
            right: 'today',
          } : {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek',
          }}
          events={events}
          datesSet={(arg) => {
            setDateRange({
              start: dayjs(arg.start).format('YYYY-MM-DD'),
              end: dayjs(arg.end).format('YYYY-MM-DD'),
            })
          }}
          eventClick={(info) => {
            setSelectedBooking(info.event.extendedProps.booking as Booking)
          }}
          height="auto"
          eventDisplay="block"
          dayMaxEvents={isMobile ? 2 : 3}
        />
      </div>

      {/* Booking Detail Modal */}
      <Modal
        title={`การจอง: ${selectedBooking?.bookingCode}`}
        open={!!selectedBooking}
        onCancel={() => setSelectedBooking(undefined)}
        footer={null}
        width={isMobile ? 'calc(100vw - 32px)' : 440}
      >
        {selectedBooking && (
          <div className="space-y-3 mt-2">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-gray-500">{t('bookings.customerName')}:</span>
              <span className="font-medium">{selectedBooking.customerName}</span>

              <span className="text-gray-500">{t('bookings.customerPhone')}:</span>
              <span>{selectedBooking.customerPhone}</span>

              <span className="text-gray-500">{t('rooms.roomNumber')}:</span>
              <span className="font-medium">{selectedBooking.room?.roomNumber ?? '-'}</span>

              <span className="text-gray-500">{t('bookings.checkInDate')}:</span>
              <span>{formatDate(selectedBooking.checkInDate)}</span>

              <span className="text-gray-500">{t('bookings.checkOutDate')}:</span>
              <span>{formatDate(selectedBooking.checkOutDate)}</span>

              <span className="text-gray-500">{t('bookings.guestCount')}:</span>
              <span>{selectedBooking.guestCount} คน</span>

              <span className="text-gray-500">{t('common.status')}:</span>
              <BookingStatusBadge status={selectedBooking.status} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
