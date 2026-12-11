
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

function getMonday(date) {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);

  const day = monday.getDay();
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));

  return monday;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatDate(date) {
  return date.toLocaleDateString('en-CA');
}

function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function BookingCalendarPage() {
  const [weekStart, setWeekStart] = useState(() =>
    getMonday(new Date())
  );
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('access_token');

      if (!token) {
        throw new Error('Please log in to view the booking calendar.');
      }

      const weekEnd = addDays(weekStart, 7);

      const response = await axios.get(
        `${API_URL}/bookings/calendar`,
        {
          params: {
            startDate: weekStart.toISOString(),
            endDate: weekEnd.toISOString(),
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookings(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load bookings.'
      );
    } finally {
      setLoading(false);
    }
  }, [API_URL, weekStart]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const previousWeek = () => {
    setWeekStart((current) => addDays(current, -7));
  };

  const nextWeek = () => {
    setWeekStart((current) => addDays(current, 7));
  };

  const currentWeek = () => {
    setWeekStart(getMonday(new Date()));
  };

  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  );

  const weekEnd = addDays(weekStart, 6);

  return (
    <main style={{ maxWidth: '1200px', margin: '35px auto', padding: '20px' }}>
      <h1>Weekly Study Space Calendar</h1>
      <p>View confirmed and pending study-space bookings throughout the week.</p>

      <div
        style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          flexWrap: 'wrap',
          margin: '24px 0',
        }}
      >
        <button onClick={previousWeek}>Previous Week</button>
        <button onClick={currentWeek}>This Week</button>
        <button onClick={nextWeek}>Next Week</button>

        <strong style={{ marginLeft: 'auto' }}>
          {weekStart.toLocaleDateString()} – {weekEnd.toLocaleDateString()}
        </strong>
      </div>

      {loading && <p>Loading bookings...</p>}

      {error && (
        <p role="alert" style={{ color: 'red' }}>
          {error}
        </p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p>No bookings found for this week.</p>
      )}

      {!loading && !error && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: '8px',
            overflowX: 'auto',
          }}
        >
          {weekDays.map((day) => {
            const dayBookings = bookings.filter((booking) => {
              const bookingStart = new Date(booking.startTime);
              const bookingEnd = new Date(booking.endTime);

              const dayStart = new Date(day);
              const dayEnd = addDays(day, 1);

              return bookingStart < dayEnd && bookingEnd > dayStart;
            });

            return (
              <section
                key={formatDate(day)}
                style={{
                  minWidth: '130px',
                  minHeight: '220px',
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  background: '#f8f9fa',
                }}
              >
                <h3 style={{ fontSize: '15px' }}>
                  {day.toLocaleDateString('en-US', {
                    weekday: 'short',
                  })}
                </h3>

                <p style={{ fontSize: '13px', color: '#666' }}>
                  {day.toLocaleDateString()}
                </p>

                {dayBookings.length === 0 && (
                  <p style={{ fontSize: '12px', color: '#888' }}>
                    No bookings
                  </p>
                )}

                {dayBookings.map((booking) => {
                  const dayStart = new Date(day);
                  const dayEnd = addDays(day, 1);

                  const visibleStart =
                    new Date(booking.startTime) < dayStart
                      ? dayStart
                      : new Date(booking.startTime);

                  const visibleEnd =
                    new Date(booking.endTime) > dayEnd
                      ? dayEnd
                      : new Date(booking.endTime);

                  return (
                    <article
                      key={booking.id}
                      style={{
                        background: '#dbeafe',
                        borderLeft: '4px solid #2563eb',
                        padding: '8px',
                        marginBottom: '8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}
                    >
                      <strong>{booking.space.name}</strong>

                      <p style={{ margin: '5px 0' }}>
                        {formatTime(visibleStart.toISOString())}
                        {' – '}
                        {formatTime(visibleEnd.toISOString())}
                      </p>

                      <span>{booking.status}</span>
                    </article>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default BookingCalendarPage;
