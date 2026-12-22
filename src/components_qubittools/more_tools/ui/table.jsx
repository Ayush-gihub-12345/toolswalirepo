export const Table = ({ className = "", ...p }) => <div className="w-full overflow-x-auto"><table className={`w-full text-sm ${className}`} {...p} /></div>;
export const TableHeader = ({ className = "", ...p }) => <thead className={className} {...p} />;
export const TableBody = (p) => <tbody {...p} />;
export const TableRow = ({ className = "", ...p }) => <tr className={`border-b border-[var(--line)] last:border-0 ${className}`} {...p} />;
export const TableHead = ({ className = "", ...p }) => <th scope="col" className={`px-3 py-2.5 text-start font-semibold text-muted ${className}`} {...p} />;
export const TableCell = ({ className = "", ...p }) => <td className={`px-3 py-2.5 align-middle ${className}`} {...p} />;
