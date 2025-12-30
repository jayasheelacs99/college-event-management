import React, { useEffect, useState } from "react";
import axios from "axios";

function EventList() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/events")
      .then((res) => setEvents(res.data))
      .catch((err) => console.error("Error fetching events:", err));
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h1>🎓 College Events</h1>
      {events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {events.map((event) => (
            <li
              key={event._id}
              style={{
                margin: "15px auto",
                width: "60%",
                padding: "15px",
                background: "#f9f9f9",
                borderRadius: "10px",
                boxShadow: "0 0 8px rgba(0,0,0,0.1)",
              }}
            >
              <h2>{event.name}</h2>
              <p><b>Date:</b> {new Date(event.date).toDateString()}</p>
              <p><b>Venue:</b> {event.venue}</p>
              <p><b>Description:</b> {event.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default EventList;