import { ImageResponse } from 'next/og';
import { FiBookOpen } from "react-icons/fi";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#7EE36B', // Icon color
          borderRadius: '6px', // Optional rounded corners
        }}
      >
        <FiBookOpen />
      </div>
    ),
    {
      ...size,
    }
  );
}
