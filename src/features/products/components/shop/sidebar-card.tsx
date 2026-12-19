// One filter group in the shop sidebar, as in the design: a bold title and
// its options, with a dashed line under the group.
const SidebarCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <section className='flex flex-col gap-4 border-b border-dashed border-brand-ink/25 pb-6'>
      <h2 className='text-[15px] font-bold uppercase leading-tight tracking-[0.08em] text-brand-ink [font-stretch:112%]'>
        {title}
      </h2>
      {children}
    </section>
  );
};

export default SidebarCard;
