/**
 * Test page for the token pipeline. Each element shows what a class does with the toto-design preset.
 */
export default function TokenTestPage() {

    return (
        <main className="flex flex-col gap-4 p-4">
            <h1 className="text-lg text-primary">Token pipeline test</h1>

            <p id="semantic-class" className="border border-default bg-surface-raised p-4 text-secondary">
                bg-surface-raised, text-secondary, border-default: styled by semantic tokens.
            </p>

            <p id="default-color" className="p-4 bg-red-500">
                bg-red-500: a Tailwind default color, no style expected.
            </p>

            <p id="opacity-modifier" className="p-4 bg-surface-raised/50">
                bg-surface-raised/50: an opacity modifier, no style expected.
            </p>
        </main>
    )
}
