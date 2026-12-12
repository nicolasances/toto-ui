export function Card({ tone }: { tone: string }) {
    return (
        <div className="bg-cyan-800 text-base text-black/50 text-[11px] bg-[#5ddef4]">
            <span className="bg-primary hover:bg-primary md:p-4">Title</span>
            <span className="bg-cyan-800">Again</span>
            <span className={`bg-${tone}-500`}>Runtime</span>
        </div>
    )
}
