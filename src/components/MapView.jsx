import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});
function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (!center) return;
    map.flyTo(center, 13, { duration: 0.8 });
  }, [center, map]);
  return null;
}
export default function MapView({ profile, loading, onError }) {
  const center = profile ? [profile.lat || 0, profile.lon || 0] : [20, 78];
  return (
    <div className='mapWrap'>
      {loading && <div className='loader'>Loading map...</div>}
      <MapContainer center={center} zoom={profile ? 13 : 5} style={{ height: 360, width: '100%' }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
        {profile && (
          <>
            <Marker position={[profile.lat || 0, profile.lon || 0]}>
              <Popup>
                <div className='popup'>
                  <div className='pname'>{profile.name}</div>
                  <div className='ploc'>{profile.location}</div>
                </div>
              </Popup>
            </Marker>
            <FlyTo center={[profile.lat || 0, profile.lon || 0]} />
          </>
        )}
      </MapContainer>
    </div>
  );
}
