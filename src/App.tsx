import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MenuConstructorPage from "./pages/constructor";
import "./App.css";
import { ToastContainer } from "./shared/ui/ToastContainer";
import { LoadingProvider } from "./shared/loading/LoadingProvider";
import { Loader } from "./shared/ui/Loader";

const App: React.FC = () => {
  return (
    <ToastContainer>
      <LoadingProvider>
        <Loader />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MenuConstructorPage />} />
          </Routes>
        </BrowserRouter>
      </LoadingProvider>
    </ToastContainer>
  );
};

export default App;
