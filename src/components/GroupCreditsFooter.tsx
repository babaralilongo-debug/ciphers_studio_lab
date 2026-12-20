import React from 'react';
import { motion } from 'motion/react';

interface GroupMember {
  order: number;
  name: string;
  rollNo: string;
}

const GROUP_04_MEMBERS: GroupMember[] = [
  { order: 1, name: 'Ume Sara', rollNo: '(25011598-010)' },
  { order: 2, name: 'Nida Shahid', rollNo: '(25011598-017)' },
  { order: 3, name: 'Arshma Afzal', rollNo: '(25011598-027)' },
  { order: 4, name: 'Qirat Majid', rollNo: '(25011598-028)' },
  { order: 5, name: 'Bareerah', rollNo: '(25011598-044)' },
  { order: 6, name: 'Babar Khan', rollNo: '(25011598-049)' },
  { order: 7, name: 'Abdullah Khan', rollNo: '(25011598-062)' },
];

export function GroupCreditsFooter() {
  return (
    <div className="border-t border-[#EAEDF6] pt-7 mt-6">
      <div className="rounded-2xl border border-[#E2E5F0] bg-[#F8F9FC] p-4 sm:p-6 space-y-5">
        {/* Animated Built with ❤️ By Group 04 Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="flex flex-col items-center text-center gap-2"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-2 font-display text-lg sm:text-xl font-bold text-slate-950 tracking-tight">
            <span>Built with</span>
            <motion.span
              aria-label="love"
              role="img"
              animate={{ scale: [1, 1.26, 1, 1.18, 1] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatDelay: 0.8,
                ease: 'easeInOut',
              }}
              className="inline-block select-none"
            >
              ❤️
            </motion.span>
            <span>By</span>
            <motion.span
              animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
              className="bg-gradient-to-r from-violet-700 via-fuchsia-600 to-emerald-600 bg-[length:200%_auto] bg-clip-text text-transparent font-extrabold"
            >
              Group 04
            </motion.span>
          </div>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="h-0.5 w-24 rounded-full bg-gradient-to-r from-violet-500 via-rose-500 to-emerald-500 origin-center"
          />
        </motion.div>

        {/* Ordered Group 04 Members & Roll Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {GROUP_04_MEMBERS.map((member, idx) => (
            <motion.div
              key={member.rollNo}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="flex items-center justify-between gap-2 sm:gap-3 rounded-xl border border-[#E2E5F0] bg-white px-3 sm:px-4 py-2.5 sm:py-3 shadow-2xs hover:border-violet-300 transition-colors min-w-0"
            >
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <span className="font-mono text-xs sm:text-sm font-bold text-violet-700 tabular-nums shrink-0">
                  {member.order}.
                </span>
                <span className="font-display text-sm sm:text-base font-semibold text-slate-950 truncate">
                  {member.name}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <span className="h-4 w-px bg-[#DCE1EE]" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
                  {member.rollNo}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
