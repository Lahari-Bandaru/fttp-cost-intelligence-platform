import { useState } from "react";
import { MapPin, Zap, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import type { SiteInput } from "@/lib/costEngine";

interface SiteInputFormProps {
  onSubmit: (input: SiteInput) => void;
  isLoading: boolean;
  startCoords: { lat: number; lng: number };
  endCoords: { lat: number; lng: number } | null;
  autoDistance: number | null;
  activeMarker: "start" | "end";
  onActiveMarkerChange: (m: "start" | "end") => void;
}

export function SiteInputForm({
  onSubmit,
  isLoading,
  startCoords,
  endCoords,
  autoDistance,
  activeMarker,
  onActiveMarkerChange,
}: SiteInputFormProps) {
  const [locationType, setLocationType] = useState("urban");
  const [distance, setDistance] = useState("5");
  const [terrain, setTerrain] = useState("flat");
  const [infrastructure, setInfrastructure] = useState("underground");

  const effectiveDistance = autoDistance != null ? autoDistance : parseFloat(distance) || 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      locationType,
      distance: effectiveDistance,
      terrain,
      infrastructure,
      latitude: startCoords.lat,
      longitude: startCoords.lng,
      endLatitude: endCoords?.lat,
      endLongitude: endCoords?.lng,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
          <MapPin className="h-4 w-4 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Site Parameters</h2>
      </div>

      <div className="space-y-3">
        <div>
          <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">Location Type</Label>
          <Select value={locationType} onValueChange={setLocationType}>
            <SelectTrigger className="bg-muted border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="urban">Urban</SelectItem>
              <SelectItem value="suburban">Suburban</SelectItem>
              <SelectItem value="rural">Rural</SelectItem>
              <SelectItem value="industrial">Industrial</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Map marker toggle */}
        <div>
          <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">Placing Node</Label>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={activeMarker === "start" ? "default" : "outline"}
              onClick={() => onActiveMarkerChange("start")}
              className="flex-1 text-xs"
            >
              <Navigation className="h-3 w-3 mr-1" /> Start Node
            </Button>
            <Button
              type="button"
              size="sm"
              variant={activeMarker === "end" ? "default" : "outline"}
              onClick={() => onActiveMarkerChange("end")}
              className="flex-1 text-xs"
            >
              <MapPin className="h-3 w-3 mr-1" /> End Node
            </Button>
          </div>
        </div>

        <div>
          <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">
            Distance (km) {autoDistance != null && <span className="text-primary">— auto-calculated</span>}
          </Label>
          {autoDistance != null ? (
            <Input
              value={autoDistance.toFixed(2)}
              readOnly
              className="bg-muted/50 border-primary/30 font-mono text-primary"
            />
          ) : (
            <Input
              type="number"
              min="0.1"
              max="100"
              step="0.1"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              className="bg-muted border-border font-mono"
            />
          )}
        </div>

        <div>
          <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">Terrain Type</Label>
          <Select value={terrain} onValueChange={setTerrain}>
            <SelectTrigger className="bg-muted border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="flat">Flat</SelectItem>
              <SelectItem value="hilly">Hilly</SelectItem>
              <SelectItem value="rocky">Rocky</SelectItem>
              <SelectItem value="marshy">Marshy</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">Infrastructure</Label>
          <Select value={infrastructure} onValueChange={setInfrastructure}>
            <SelectTrigger className="bg-muted border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="underground">Underground</SelectItem>
              <SelectItem value="aerial">Aerial</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="existing_duct">Existing Duct</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">Start Lat</Label>
            <Input value={startCoords.lat.toFixed(4)} readOnly className="bg-muted/50 border-border font-mono text-sm text-muted-foreground" />
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">Start Lng</Label>
            <Input value={startCoords.lng.toFixed(4)} readOnly className="bg-muted/50 border-border font-mono text-sm text-muted-foreground" />
          </div>
        </div>
        {endCoords && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">End Lat</Label>
              <Input value={endCoords.lat.toFixed(4)} readOnly className="bg-muted/50 border-border font-mono text-sm text-muted-foreground" />
            </div>
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-1.5 block">End Lng</Label>
              <Input value={endCoords.lng.toFixed(4)} readOnly className="bg-muted/50 border-border font-mono text-sm text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      <Button type="submit" disabled={isLoading} className="w-full glow-primary font-semibold">
        <Zap className="h-4 w-4 mr-2" />
        {isLoading ? "Agents Processing..." : "Run Cost Estimation"}
      </Button>
    </form>
  );
}
