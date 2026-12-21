import { VERIFICATION_COPY } from '../constants/settings-constants';

export function VerificationPanel({ verified }: { verified: boolean }) {
  return (
    <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
      <span
        className={`inline-flex h-7 items-center gap-2 rounded-full px-3 text-[11px] font-medium tracking-[0.2em] uppercase ${
          verified ? 'bg-[#5E6E4F]/10 text-[#4E5D41]' : 'bg-[#C9963F]/12 text-[#9A6F25]'
        }`}
      >
        <span className={`size-1.5 rounded-full ${verified ? 'bg-[#5E6E4F]' : 'bg-[#C9963F]'}`} />
        {verified ? VERIFICATION_COPY.verified : VERIFICATION_COPY.pending}
      </span>
      <p className='text-[14px] text-[#2E2B26]'>{verified ? VERIFICATION_COPY.verifiedBody : VERIFICATION_COPY.pendingBody}</p>
    </div>
  );
}
