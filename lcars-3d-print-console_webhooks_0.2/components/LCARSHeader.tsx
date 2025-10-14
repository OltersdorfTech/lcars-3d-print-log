
import React from 'react';
import { LCARS_COLORS } from '../constants';

const LCARSHeader: React.FC = () => {
  return (
    <div className="flex items-stretch">
      <div className={`${LCARS_COLORS.primary.bg} p-3 rounded-tl-3xl rounded-bl-3xl`}>
        <span className="text-2xl font-bold uppercase text-black">SYS.3D</span>
      </div>
      <div className="flex-grow bg-black border-t-8 border-b-8 border-orange-400 flex items-center justify-end p-3">
        <h2 className="text-3xl font-bold uppercase text-orange-400 tracking-widest">
          3D MANUFACTURING LOG & ESTIMATOR
        </h2>
      </div>
    </div>
  );
};

export default LCARSHeader;
