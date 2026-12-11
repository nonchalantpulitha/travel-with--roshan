import { useState } from "react";
import { api } from "../api.js";

const accommodationOptions = [
    "Luxury Hotels",
    "Comfort Hotels",
    "Boutique Hotels",
    "Budget Friendly",
    "Own Accommodation",
    "No Preference"
];

const interestsList = [
    "Culture & Heritage",
    "Wildlife & Safaris",
    "Beaches & Relaxation",
    "Hill Country",
    "Adventure Activities",
    "Ayurveda & Wellness"
];

export default function Contact({
    tours,
    selectedTour,
    selectTour
}) {

    const [arrivalDate, setArrivalDate] = useState("");
    const [departureDate, setDepartureDate] = useState("");
    const [accommodation, setAccommodation] =
        useState("No Preference");

    const [interests, setInterests] = useState([]);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);

    const phone =
        (import.meta.env.VITE_WHATSAPP_NUMBER || "").trim();

    const nights = arrivalDate && departureDate
        ? Math.round(
            (new Date(departureDate) - new Date(arrivalDate)) /
            (1000 * 60 * 60 * 24)
          )
        : null;

    const stayDays = nights !== null && nights >= 0
        ? nights + 1
        : 0;

    function toggleInterest(interest) {

        setInterests(previous =>
            previous.includes(interest)
                ? previous.filter(item => item !== interest)
                : [...previous, interest]
        );
    }

    async function submit(event) {

        event.preventDefault();

        if (stayDays < 1 || stayDays > 90) {
            setNotice({
                ok: false,
                message: "Please select valid travel dates."
            });
            return;
        }

        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(form));

        const inquiry = {
            ...data,
            arrivalDate,
            departureDate,
            stayDays,
            adults: Number(data.adults),
            children: Number(data.children),
            rooms: Number(data.rooms || 0),
            accommodation,
            interests
        };

        setBusy(true);
        setNotice(null);

        try {

            const result = await api("/inquiries", {
                method: "POST",
                body: inquiry
            });

            setNotice({
                ok: true,
                message: result.message
            });

            form.reset();

            setArrivalDate("");
            setDepartureDate("");
            setAccommodation("No Preference");
            setInterests([]);
            selectTour("custom");

        } catch (error) {

            setNotice({
                ok: false,
                message: error.message
            });

        } finally {
            setBusy(false);
        }
    }

    return (

        <section className="trip-planner" id="contact">

            <div className="planner-heading">

                <p className="eyebrow green">
                    YOUR JOURNEY, YOUR CHOICE
                </p>

                <h2>Design Your Dream Holiday</h2>

                <p>
                    Tell us about your ideal Sri Lankan adventure.
                    Indika will help create a personalized itinerary
                    according to your preferences.
                </p>

            </div>

            <form className="planner-form" onSubmit={submit}>

                {/* Travel Dates */}

                <div className="planner-section">

                    <h3>01. Travel Dates</h3>

                    <div className="planner-grid">

                        <label>
                            Arrival Date

                            <input
                                type="date"
                                value={arrivalDate}
                                onChange={e =>
                                    setArrivalDate(e.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Departure Date

                            <input
                                type="date"
                                min={arrivalDate}
                                value={departureDate}
                                onChange={e =>
                                    setDepartureDate(e.target.value)
                                }
                                required
                            />
                        </label>

                    </div>

                    {stayDays > 0 && (

                        <div className="duration-display">
                            {stayDays} Days / {nights} Nights
                        </div>

                    )}

                </div>

                {/* Guests */}

                <div className="planner-section">

                    <h3>02. Number of Guests</h3>

                    <div className="planner-grid">

                        <label>
                            Adults

                            <input
                                type="number"
                                name="adults"
                                min="1"
                                max="100"
                                defaultValue="2"
                                required
                            />
                        </label>

                        <label>
                            Children

                            <input
                                type="number"
                                name="children"
                                min="0"
                                max="99"
                                defaultValue="0"
                                required
                            />
                        </label>

                    </div>

                </div>

                {/* Accommodation */}

                <div className="planner-section">

                    <h3>03. Accommodation Preference</h3>

                    <div className="option-grid">

                        {accommodationOptions.map(option => (

                            <label
                                key={option}
                                className={
                                    `option-card ${
                                        accommodation === option
                                            ? "selected"
                                            : ""
                                    }`
                                }
                            >

                                <input
                                    type="radio"
                                    name="accommodation"
                                    value={option}
                                    checked={accommodation === option}
                                    onChange={() =>
                                        setAccommodation(option)
                                    }
                                />

                                {option}

                            </label>

                        ))}

                    </div>

                    {accommodation !== "Own Accommodation" && (

                        <label className="rooms-field">

                            Number of Rooms Required

                            <input
                                type="number"
                                name="rooms"
                                min="1"
                                max="100"
                                defaultValue="1"
                                required
                            />

                        </label>

                    )}

                </div>

                {/* Travel Interests */}

                <div className="planner-section">

                    <h3>04. What Would You Like to Experience?</h3>

                    <p>Select all that interest you.</p>

                    <div className="option-grid">

                        {interestsList.map(interest => (

                            <label
                                key={interest}
                                className={
                                    `option-card ${
                                        interests.includes(interest)
                                            ? "selected"
                                            : ""
                                    }`
                                }
                            >

                                <input
                                    type="checkbox"
                                    checked={
                                        interests.includes(interest)
                                    }
                                    onChange={() =>
                                        toggleInterest(interest)
                                    }
                                />

                                {interest}

                            </label>

                        ))}

                    </div>

                </div>

                {/* Preferred Tour */}

                <div className="planner-section">

                    <h3>05. Preferred Tour</h3>

                    <select
                        name="tourId"
                        value={selectedTour}
                        onChange={e =>
                            selectTour(e.target.value)
                        }
                    >

                        <option value="custom">
                            Create My Own Tour
                        </option>

                        {tours.map(tour => (

                            <option
                                key={tour._id}
                                value={tour._id}
                            >
                                {tour.title}
                            </option>

                        ))}

                    </select>

                </div>

                {/* Personal Information */}

                <div className="planner-section">

                    <h3>06. Personal Information</h3>

                    <div className="planner-grid">

                        <label>
                            Full Name

                            <input
                                type="text"
                                name="name"
                                required
                                maxLength="100"
                            />
                        </label>

                        <label>
                            Email Address

                            <input
                                type="email"
                                name="email"
                                required
                            />
                        </label>

                        <label>
                            Nationality

                            <input
                                type="text"
                                name="country"
                                required
                            />
                        </label>

                        <label>
                            WhatsApp Number

                            <input
                                type="tel"
                                name="phone"
                                placeholder="+44..."
                            />
                        </label>

                    </div>

                    <label>

                        Additional Requirements

                        <textarea
                            name="message"
                            rows="5"
                            maxLength="2000"
                            placeholder="Tell us about places you would like to visit or any special requirements..."
                        />

                    </label>

                </div>

                <small>
                    Your information will be used to respond to
                    your travel inquiry. Submitting this form does
                    not confirm a booking.
                </small>

                <button
                    className="planner-submit"
                    type="submit"
                    disabled={busy}
                >
                    {busy
                        ? "Submitting..."
                        : "Design My Custom Tour"
                    }
                </button>

                {notice && (

                    <p
                        role="status"
                        className={`notice ${
                            notice.ok ? "success" : "error"
                        }`}
                    >
                        {notice.message}
                    </p>

                )}

                {/^\d{8,15}$/.test(phone) && (

                    <a
                        className="button secondary"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={`https://wa.me/${phone}`}
                    >
                        Chat with Indika on WhatsApp
                    </a>

                )}

            </form>

        </section>
    );
}