const Card = ({ children, className = '', hover = false, onClick, ...props }) => (
  <div
    className={`bg-white dark:bg-[#111a2e] rounded-2xl border border-gray-200 dark:border-white/10 shadow-[0_1px_2px_rgba(11,31,58,.04),0_8px_24px_-12px_rgba(11,31,58,.12)] ${
      hover ? 'hover:-translate-y-1 hover:border-primary-400 transition-all duration-200 cursor-pointer' : ''
    } ${className}`}
    onClick={onClick}
    {...props}
  >
    {children}
  </div>
)

export default Card
