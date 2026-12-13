import { readFileSync } from 'node:fs'
import Ajv from 'ajv'
import { ComponentManifest } from './model.js'
import { InvalidManifestError } from './errors.js'

const SCHEMA_URL = new URL('./manifest.schema.json', import.meta.url)

/**
 * Validates component manifests against the manifest JSON Schema.
 */
export class ManifestValidator {

    private readonly validateSchema = new Ajv({ allErrors: true }).compile(JSON.parse(readFileSync(SCHEMA_URL, 'utf8')))

    /**
     * Checks a manifest. Every problem found is reported, not only the first.
     *
     * @param {unknown} manifest - The parsed JSON of a manifest.
     * @param {string} source - The manifest file name, used in the error message.
     *
     * @returns {ComponentManifest} The manifest, typed.
     *
     * @throws {InvalidManifestError} When a required field is missing or a field is invalid.
     */
    validate(manifest: unknown, source: string): ComponentManifest {

        if (this.validateSchema(manifest)) return manifest as ComponentManifest

        const problems = (this.validateSchema.errors ?? []).map(error => `  ${error.instancePath || '/'} ${error.message}${this.missingProperty(error.params)}`)

        throw new InvalidManifestError(`Manifest ${source} is invalid:\n${problems.join('\n')}`)
    }

    private missingProperty(params: Record<string, unknown>): string {

        const missing = params.missingProperty ?? params.additionalProperty

        return missing ? ` (${String(missing)})` : ''
    }
}
