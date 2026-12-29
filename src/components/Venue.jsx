import VenueStage from "./VenueStage";

export default function Venue({ wedding }) {
  const { venue } = wedding;
  const q = encodeURIComponent(venue.mapQuery);
  return (
    <VenueStage id="venue">
      <h2 className="script vn-title">Venue</h2>
      <h3 className="vn-name">{venue.name}</h3>
      <p className="vn-address">{venue.address}</p>
      <div className="vn-map">
        <iframe
          title="Venue map"
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <a
        className="btn vn-btn"
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        📍 Get Directions
      </a>
    </VenueStage>
  );
}
