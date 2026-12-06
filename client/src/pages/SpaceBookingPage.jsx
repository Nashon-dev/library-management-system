
import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setMessage('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (formData.endTime <= formData.startTime) {
      setMessage('End time must be later than start time.');
      return;
    }

    setMessage('Booking details captured successfully.');
    console.log('Booking details:', formData);
  };

  return (
    <main style={{ maxWidth: '550px', margin: '40px auto', padding: '24px' }}>
      <h1>Book a Space</h1>
      <p>Complete the form below to request a space booking.</p>

      {message && (
        <p role="status" style={{ color: 'green' }}>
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
            style={{ display: 'block', width: '100%', padding: '10px' }}
          >
            <option value="">Choose a space</option>
            <option value="Study Room A">Study Room A</option>
            <option value="Study Room B">Study Room B</option>
            <option value="Discussion Room">Discussion Room</option>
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
            min={new Date().toLocaleDateString('en-CA')}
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

        <button type="submit">Submit Booking</button>
      </form>
    </main>
  );
}

export default SpaceBookingPage;
