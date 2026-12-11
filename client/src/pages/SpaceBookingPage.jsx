import { useEffect, useState } from 'react';
import axios from 'axios';

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const token = localStorage.getItem('access_token');

        if (!token) {
          throw new Error('Please log in before booking a space.');
        }

        const response = await axios.get(
          `${API_URL}/bookings/spaces`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setSpaces(response.data);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          error.message ||
          'Unable to load available spaces.'
        );
        setMessageType('error');
      } finally {
        setLoadingSpaces(false);
      }
    };

    fetchSpaces();
  }, [API_URL]);

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.endTime <= formData.startTime) {
      setMessage('End time must be later than start time.');
      setMessageType('error');
      return;
    }

    const token = localStorage.getItem('access_token');

    if (!token) {
      setMessage('Your session has expired. Please log in again.');
      setMessageType('error');
      return;
    }

    const startDateTime = new Date(
      `${formData.date}T${formData.startTime}:00`
    );

    const endDateTime = new Date(
      `${formData.date}T${formData.endTime}:00`
    );

    if (startDateTime <= new Date()) {
      setMessage('Please select a future booking time.');
      setMessageType('error');
      return;
    }

    const bookingData = {
      spaceId: Number(formData.space),
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
    };

    try {
      setSubmitting(true);
      setMessage('');

      await axios.post(
        `${API_URL}/bookings`,
        bookingData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage('Your space booking was submitted successfully!');
      setMessageType('success');

      setFormData((previousData) => ({
        ...previousData,
        startTime: '',
        endTime: '',
      }));
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Unable to submit your booking. Please try again.';

      setMessage(
        Array.isArray(errorMessage)
          ? errorMessage.join(', ')
          : errorMessage
      );

      setMessageType('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ maxWidth: '550px', margin: '40px auto', padding: '24px' }}>
      <h1>Book a Space</h1>
      <p>Complete the form below to request a space booking.</p>

      {message && (
        <p
          role="status"
          style={{
            color: messageType === 'success' ? 'green' : 'red',
          }}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '18px' }}>
          <label htmlFor="space">Select Space</label>

          <select
            id="space"
            name="space"
            value={formData.space}
            onChange={handleChange}
            required
            disabled={loadingSpaces || spaces.length === 0}
            style={{ display: 'block', width: '100%', padding: '10px' }}
          >
            <option value="">
              {loadingSpaces ? 'Loading spaces...' : 'Choose a space'}
            </option>

            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name} {space.capacity ? `(Capacity: ${space.capacity})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '18px' }}>
          <label htmlFor="date">Booking Date</label>

          <input
            id="date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            min={getTodayDate()}
            required
            style={{ display: 'block', width: '100%', padding: '10px' }}
          />
        </div>

        <div style={{ marginBottom: '18px' }}>
          <label htmlFor="startTime">Start Time</label>

          <input
            id="startTime"
            name="startTime"
            type="time"
            value={formData.startTime}
            onChange={handleChange}
            required
            style={{ display: 'block', width: '100%', padding: '10px' }}
          />
        </div>

        <div style={{ marginBottom: '18px' }}>
          <label htmlFor="endTime">End Time</label>

          <input
            id="endTime"
            name="endTime"
            type="time"
            value={formData.endTime}
            onChange={handleChange}
            required
            style={{ display: 'block', width: '100%', padding: '10px' }}
          />
        </div>

        <button
          type="submit"
          disabled={loadingSpaces || submitting || spaces.length === 0}
        >
          {submitting ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>
    </main>
  );
}

export default SpaceBookingPage;
