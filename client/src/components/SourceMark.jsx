import React from 'react';
import { UserCheck, ShieldCheck, Briefcase, FileText } from 'lucide-react';

/**
 * Source Mark Component (Signature Element)
 * Minimal muted text: "Owner direct · Verified" or "Agent listing"
 * Avoids loud flashy badges; maintains printed editorial tone.
 */
export const SourceMark = ({ source, verification, brokerageType, brokerageAmount }) => {
  const isOwner = source === 'owner_submitted';
  const isAgent = source === 'agent_submitted';
  const isVerified = verification === 'verified';
  const isNoBrokerage = isOwner && (brokerageType === 'none' || brokerageAmount === 0 || !brokerageAmount);

  let label = isOwner ? 'Owner direct' : isAgent ? 'Agent listing' : 'Imported dataset';
  if (isNoBrokerage && isOwner) {
    label = 'Owner direct · No brokerage';
  }
  if (isVerified) {
    label += ' · Verified';
  }

  return (
    <div className="source-mark-wrapper">
      {isVerified ? (
        <ShieldCheck size={13} className="source-mark-icon" aria-hidden="true" />
      ) : isOwner ? (
        <UserCheck size={13} className="source-mark-icon" aria-hidden="true" />
      ) : isAgent ? (
        <Briefcase size={13} className="source-mark-icon" aria-hidden="true" />
      ) : (
        <FileText size={13} className="source-mark-icon" aria-hidden="true" />
      )}
      <span className="source-mark-text">{label}</span>
    </div>
  );
};

export default SourceMark;
