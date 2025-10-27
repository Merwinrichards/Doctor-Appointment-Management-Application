import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentsAPI, doctorsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    reason: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookedTimes, setBookedTimes] = useState([]);

  useEffect(() => {
    fetchDoctor();
  }, [doctorId]);

  useEffect(() => {
    if (formData.date) {
      fetchAvailability();
    }
  }, [formData.date]);

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      const response = await doctorsAPI.getById(doctorId);
      setDoctor(response.data.doctor);
    } catch (error) {
      console.error('Error fetching doctor:', error);
      toast.error('Failed to load doctor information');
      navigate('/doctors');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    try {
      const response = await doctorsAPI.getAvailability(doctorId, {
        date: formData.date
      });
      setAvailableSlots(response.data.availableSlots || []);
      setBookedTimes(response.data.bookedTimes || []);
    } catch (error) {
      console.error('Error fetching availability:', error);
      toast.error('Failed to load availability');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.date || !formData.time || !formData.reason) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      await appointmentsAPI.create({
        doctorId,
        date: formData.date,
        time: formData.time,
        reason: formData.reason,
      });
      
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to book appointment';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getAvailableTimes = () => {
    if (!formData.date || !doctor?.availableSlots) return [];
    
    const selectedDate = new Date(formData.date);
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
    
    const daySlot = doctor.availableSlots.find(slot => slot.day === dayName);
    if (!daySlot) return [];
    
    const times = [];
    const startTime = daySlot.startTime;
    const endTime = daySlot.endTime;
    
    // Generate time slots (assuming 30-minute intervals)
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    
    while (start < end) {
      const timeString = start.toTimeString().slice(0, 5);
      if (!bookedTimes.includes(timeString)) {
        times.push(timeString);
      }
      start.setMinutes(start.getMinutes() + 30);
    }
    
    return times;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Doctor not found</h2>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Book Appointment with Dr. {doctor.name}
          </h1>
          <p className="text-gray-600">{doctor.specialization}</p>
          <p className="text-sm text-gray-500">Consultation Fee: ₹{doctor.consultationFee}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="input-field"
              required
            />
          </div>

          {formData.date && (
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-2">
                Select Time
              </label>
              <div className="grid grid-cols-3 gap-2">
                {getAvailableTimes().map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setFormData({ ...formData, time })}
                    className={`p-2 text-sm rounded border ${
                      formData.time === time
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
              {getAvailableTimes().length === 0 && (
                <p className="text-sm text-gray-500 mt-2">
                  No available slots for the selected date.
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Appointment
            </label>
            <textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows={4}
              className="input-field"
              placeholder="Please describe the reason for your appointment..."
              required
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={submitting || !formData.time}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {submitting ? 'Booking...' : 'Book Appointment'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/doctors')}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;

