import React, { useState } from "react";
import QuotationForm from "./components/QuotationForm";
import "./App.css";

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Proposal Generator</h1>
        <p></p>
      </header>
      <main>
        <QuotationForm />
      </main>
    </div>
  );
}

export default App;
