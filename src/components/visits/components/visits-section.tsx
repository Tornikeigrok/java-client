export function VisitsEmpty({ title, body }: { title: string; body: string }) {
  return (
    <>
      <h3 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-[#1C1A17]'>{title}</h3>
      <p className='mt-3 text-[15px] leading-relaxed text-[#5F594F]'>{body}</p>
    </>
  );
}
