import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { resolveMidtermTopicRoute } from './topicRouteMap';

interface InlineTopicStampProps {
  topicName: string;
  courseSlug: string;
  className?: string;
}

export default function InlineTopicStamp({
  topicName,
  courseSlug,
  className = '',
}: InlineTopicStampProps) {
  const location = useLocation();
  const route = resolveMidtermTopicRoute(topicName);
  const baseDestination = route ? `/course/${courseSlug}/analysis/${route}` : `/course/${courseSlug}/analysis`;
  const query = new URLSearchParams(location.search).get('demo') === 'true' ? '?demo=true' : '';
  const destination = `${baseDestination}${query}`;

  return (
    <motion.span
      className={`inline-flex items-center ${className}`}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
    >
      <Link
        to={destination}
        className="group relative inline-flex items-center"
      >
        {/* Stamp border container */}
        <span
          className="
            relative inline-flex items-center px-2 py-0.5
            font-mono text-xs font-semibold uppercase tracking-wider
            text-blueprint-navy
            border-2 border-blueprint-navy/60
            rounded-sm
            bg-blueprint-navy/5
            transition-all duration-200
            group-hover:border-blueprint-navy
            group-hover:bg-blueprint-navy/10
            group-hover:shadow-sm
          "
          style={{
            transform: 'rotate(-1deg)',
          }}
        >
          {/* Stamp text */}
          <span className="relative z-10">{topicName}</span>

          {/* Subtle stamp texture */}
          <span
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 4 4' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='%231E3A5F'/%3E%3C/svg%3E")`,
              backgroundSize: '4px 4px',
            }}
          />
        </span>

        {/* Hover indicator */}
        <motion.span
          className="ml-1.5 text-blueprint-navy/40 opacity-0 group-hover:opacity-100 transition-opacity"
          initial={{ x: -2 }}
          whileHover={{ x: 0 }}
        >
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </motion.span>
      </Link>
    </motion.span>
  );
}
