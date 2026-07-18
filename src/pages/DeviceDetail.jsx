import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import SipSafe from './devices/SipSafe';
import BreatheSafe from './devices/BreatheSafe';
import HearSafe from './devices/HearSafe';

export default function DeviceDetail() {
  const { id } = useParams();
  if (id === 'sipsafe') return <SipSafe />;
  if (id === 'breathesafe') return <BreatheSafe />;
  if (id === 'hearsafe') return <HearSafe />;
  return <Navigate to="/devices" replace />;
}