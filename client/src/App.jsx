import React from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Movie from "./pages/Movie";
import MovieDetails from "./pages/MovieDetails";
import SeatLayout from "./pages/SeatLayout";
import MyBookings from "./pages/MyBookings";
import Favouraite from "./pages/Favouraite";
import Footer from "./components/Footer";
import {Toaster} from "react-hot-toast"

const App = () => {
  const isAdmin = useLocation().pathname.startsWith("/admin")

  return (
    <>
    <Toaster/>
      {!isAdmin && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Movie />} />
        <Route path="/movies/:id" element={<MovieDetails />} />
        <Route path="/movies/:id/:date" element={<SeatLayout />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/favouraite" element={<Favouraite />} />
      </Routes>
      {!isAdmin && <Footer />}

    </>
  );
};

export default App;
