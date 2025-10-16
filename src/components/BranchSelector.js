'use client';

import { Box, Card, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';

// Dynamically import react-leaflet components
const MapContainer = dynamic(
  () => import('react-leaflet').then((m) => m.MapContainer),
  { ssr: false },
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((m) => m.TileLayer),
  { ssr: false },
);
const Marker = dynamic(() => import('react-leaflet').then((m) => m.Marker), {
  ssr: false,
});
const Popup = dynamic(() => import('react-leaflet').then((m) => m.Popup), {
  ssr: false,
});

// Dynamically import leaflet only on client
let L;
if (typeof window !== 'undefined') {
  import('leaflet').then((leaflet) => {
    L = leaflet.default;
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png',
      shadowUrl:
        'https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png',
    });
  });
}

const branches = [
  {
    name: 'SM Aura Premier',
    city: 'Metro Manila, Taguig, PH',
    coords: [14.5523, 121.048],
  },
  {
    name: 'SM Makati',
    city: 'Metro Manila, Makati, PH',
    coords: [14.5535, 121.0244],
  },
  {
    name: 'SM Sta. Mesa',
    city: 'Metro Manila, Manila, PH',
    coords: [14.6026, 121.0178],
  },
];

export default function BranchSelector() {
  const [selectedBranch, setSelectedBranch] = useState(branches[1]);

  useEffect(() => {
    const saved = localStorage.getItem('branch_location');
    if (saved) {
      const parsed = JSON.parse(saved);
      const found = branches.find((b) => b.name === parsed.branch_name);
      if (found) setSelectedBranch(found);
    }
  }, []);

  return (
    <Flex direction={{ base: 'column', md: 'row' }} gap={4} w='100%' h='100%'>
      <Stack w={{ base: '100%', md: '40%' }} gap={3}>
        {branches.map((branch) => (
          <Card.Root
            key={branch.name}
            variant={selectedBranch.name === branch.name ? 'solid' : 'outline'}
            colorPalette='blue'
            cursor='pointer'
            transition='0.2s'
            onClick={() => {
              setSelectedBranch(branch);
              const branchData = {
                branch_name: branch.name,
                branch_address: branch.city,
              };
              localStorage.setItem(
                'branch_location',
                JSON.stringify(branchData),
              );
            }}
          >
            <Card.Body p={4}>
              <Heading size='md'>{branch.name}</Heading>
              <Text fontSize='sm' color='gray.600'>
                {branch.city}
              </Text>
            </Card.Body>
          </Card.Root>
        ))}
      </Stack>

      <Box w={{ base: '100%', md: '60%' }} flex={1} h='400px'>
        {typeof window !== 'undefined' && (
          <MapContainer
            key={selectedBranch.name}
            center={selectedBranch.coords}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
              url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            />
            <Marker position={selectedBranch.coords}>
              <Popup>
                <b>{selectedBranch.name}</b>
                <br />
                {selectedBranch.city}
              </Popup>
            </Marker>
          </MapContainer>
        )}
      </Box>
    </Flex>
  );
}
