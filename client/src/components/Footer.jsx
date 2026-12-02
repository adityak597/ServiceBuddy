import React from 'react';

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="bg-light py-4 border-top mt-auto">
      <div className="container text-center text-muted">
        <p className="mb-1">
          <strong>ServiceBuddy</strong> &copy; {currentYear} — On-Demand Home Services Platform
        </p>
        <small className="text-secondary">
          Full-Stack Setup: React (Vite) + Express.js API + MongoDB
        </small>
      </div>
    </footer>
  );
}

export default Footer;
