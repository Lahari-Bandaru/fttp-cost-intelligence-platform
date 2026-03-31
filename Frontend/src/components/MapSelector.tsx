import { useMemo, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const endIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapSelectorProps {
  startCoords: { lat: number; lng: number };
  endCoords: { lat: number; lng: number } | null;
  activeMarker: "start" | "end";
  onSelectStart: (coords: { lat: number; lng: number }) => void;
  onSelectEnd: (coords: { lat: number; lng: number }) => void;
}

function MapClickHandler({
  activeMarker,
  onSelectStart,
  onSelectEnd,
}: {
  activeMarker: "start" | "end";
  onSelectStart: (coords: { lat: number; lng: number }) => void;
  onSelectEnd: (coords: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e) {
      const coords = { lat: e.latlng.lat, lng: e.latlng.lng };
      if (activeMarker === "start") onSelectStart(coords);
      else onSelectEnd(coords);
    },
  });
  return null;
}

function FlyToLocation({ coords, zoom }: { coords: { lat: number; lng: number } | null; zoom: number }) {
  const map = useMap();
  if (coords) {
    map.flyTo([coords.lat, coords.lng], zoom, { duration: 1.5 });
  }
  return null;
}

export function MapSelector({ startCoords, endCoords, activeMarker, onSelectStart, onSelectEnd }: MapSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [flyZoom, setFlyZoom] = useState(13);

  const polylinePositions = useMemo(() => {
    if (!endCoords) return null;
    return [
      [startCoords.lat, startCoords.lng] as [number, number],
      [endCoords.lat, endCoords.lng] as [number, number],
    ];
  }, [startCoords, endCoords]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      const data = await res.json();
      if (data.length > 0) {
        const { lat, lon } = data[0];
        const coords = { lat: parseFloat(lat), lng: parseFloat(lon) };
        if (activeMarker === "start") onSelectStart(coords);
        else onSelectEnd(coords);
        setFlyTarget(coords);
        setFlyZoom(13);
      }
    } catch (err) {
      console.error("Geocoding failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-2">
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search location (e.g., Hyderabad)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8 pr-8 bg-muted border-border text-sm h-8"
        />
        {isSearching && (
          <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-primary" />
        )}
      </form>
      <div className="rounded-lg overflow-hidden border border-border h-full min-h-[280px]">
        <MapContainer
          center={[startCoords.lat, startCoords.lng]}
          zoom={6}
          className="h-full w-full"
          style={{ minHeight: "280px" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[startCoords.lat, startCoords.lng]} />
          {endCoords && <Marker position={[endCoords.lat, endCoords.lng]} icon={endIcon} />}
          {polylinePositions && (
            <Polyline positions={polylinePositions} pathOptions={{ color: "hsl(168, 80%, 50%)", weight: 3, dashArray: "8 4" }} />
          )}
          <MapClickHandler activeMarker={activeMarker} onSelectStart={onSelectStart} onSelectEnd={onSelectEnd} />
          <FlyToLocation coords={flyTarget} zoom={flyZoom} />
        </MapContainer>
      </div>
    </div>
  );
}
