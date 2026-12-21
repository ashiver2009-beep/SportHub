import React, { createContext, useState, useContext } from 'react';

type Booking = {
  id: string;
  trainerName: string;
  date: string;
  time: string;
  price: number;
  status: 'confirmed' | 'pending';
};

type BookingContextType = {
  bookings: Booking[];
  venueBookings: Booking[];
  addBooking: (booking: Booking) => void;
  addVenueBooking: (booking: Booking) => void;
  removeBooking: (id: string) => void;
  isAlreadyBooked: (trainerName: string, date: string) => boolean;
};

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [venueBookings, setVenueBookings] = useState<Booking[]>([]);

  const addBooking = (booking: Booking) => {
    setBookings((prev) => [...prev, booking]);
  };

  const addVenueBooking = (booking: Booking) => {
    setVenueBookings((prev) => [...prev, booking]);
  };

  const removeBooking = (id: string) => {
    setBookings((prev) => prev.filter((booking) => booking.id !== id));
    setVenueBookings((prev) => prev.filter((booking) => booking.id !== id));
  };

  const isAlreadyBooked = (trainerName: string, date: string) => {
    const all = [...bookings, ...venueBookings];
    return all.some(b => b.trainerName === trainerName && b.date === date);
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        venueBookings,
        addBooking,
        addVenueBooking,
        removeBooking,
        isAlreadyBooked,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBookings must be used within a BookingProvider');
  return context;
}