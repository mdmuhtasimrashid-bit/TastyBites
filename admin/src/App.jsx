import React from "react";
import Navbar from "./components/Navbar/Navbar";
import Sidebar from "./components/Sidebar/Sidebar";
import { Route, Routes } from "react-router-dom";
import Add from "./pages/Add/Add";
import List from "./pages/List/List";
import Edit from "./pages/Edit/Edit";
import Orders from "./pages/Orders/Orders";
import PaymentSettings from "./pages/PaymentSettings/PaymentSettings";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./components/Login/Login";

const App = () => {
  const url = "http://localhost:4000";
  return (
    <div>
      <ToastContainer />
      <Navbar />
      <hr />
      <div className="app-content">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Login url={url}/>} />
          <Route path="/add" element={<Add url={url}/>} />
          <Route path="/list" element={<List url={url}/>} />
          <Route path="/edit/:id" element={<Edit url={url}/>} />
          <Route path="/orders" element={<Orders url={url}/>} />
          <Route path="/payment-settings" element={<PaymentSettings url={url}/>} />
        </Routes>
      </div>
    </div>
  );
};

export default App;