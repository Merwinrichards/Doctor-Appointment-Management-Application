import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doctorsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const DoctorProfile = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      const response = await doctorsAPI.getById(id);
      setDoctor(response.data.doctor);
    } catch (error) {
      console.error('Error fetching doctor:', error);
      toast.error('Failed to load doctor profile');
    } finally {
      setLoading(false);
    }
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
        <Link to="/doctors" className="text-blue-600 hover:text-blue-800">
          Back to Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Doctor Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{doctor.name}</h1>
              <p className="text-xl text-blue-600 font-medium">{doctor.specialization}</p>
              <p className="text-gray-600">{doctor.experience} years of experience</p>
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <Link
              to={`/book-appointment/${doctor._id}`}
              className="btn-primary text-lg px-6 py-3"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>

      {/* Doctor Details */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Contact Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
          <div className="space-y-3">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="text-gray-700">{doctor.contact}</span>
            </div>
            
            {doctor.address && (
              <div className="flex items-start">
                <svg className="w-5 h-5 text-gray-400 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="text-gray-700">
                  <div>{doctor.address.street}</div>
                  <div>{doctor.address.city}, {doctor.address.state} {doctor.address.zipCode}</div>
                </div>
              </div>
            )}
            
            <div className="flex items-center">
              <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
              <span className="text-gray-700">₹{doctor.consultationFee} per consultation</span>
            </div>
          </div>
        </div>

        {/* Qualifications */}
        {doctor.qualifications && doctor.qualifications.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Qualifications</h2>
            <ul className="space-y-2">
              {doctor.qualifications.map((qual, index) => (
                <li key={index} className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">{qual}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Bio */}
      {doctor.bio && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About Dr. {doctor.name}</h2>
          <p className="text-gray-700 leading-relaxed">{doctor.bio}</p>
        </div>
      )}

      {/* Available Slots */}
      {doctor.availableSlots && doctor.availableSlots.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Time Slots</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctor.availableSlots.map((slot, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900">{slot.day}</h3>
                <p className="text-sm text-gray-600">
                  {slot.startTime} - {slot.endTime}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="text-center">
        <Link to="/doctors" className="btn-secondary">
          Back to Doctors
        </Link>
      </div>
    </div>
  );
};

export default DoctorProfile;

