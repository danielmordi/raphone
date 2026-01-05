'use client';

interface DialpadProps {
    onDigit: (digit: string) => void;
    onCall: () => void;
    phoneNumber: string;
}

const dialpadKeys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['*', '0', '#'],
];

export default function Dailpad({
    onDigit,
    onCall,
    phoneNumber,
}: DialpadProps) {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-12">
            <div className="w-full max-w-xs space-y-3">
                {dialpadKeys.map((row, rowIdx) => (
                    <div key={rowIdx} className="flex gap-3">
                        {row.map((key) => (
                            <button
                                key={key}
                                onClick={() => onDigit(key)}
                                className="flex flex-1 cursor-pointer items-center justify-center rounded-full border border-border bg-card py-4 text-lg font-semibold text-foreground transition-colors hover:bg-muted active:scale-95"
                            >
                                {key}
                            </button>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
