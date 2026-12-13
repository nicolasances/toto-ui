/** A manifest breaks a rule. The message names the manifest file. */
export class ManifestError extends Error {

    constructor(message: string) {
        super(message)
        this.name = new.target.name
    }
}

/** A manifest does not match the manifest JSON Schema. */
export class InvalidManifestError extends ManifestError { }

/** A component is exported without a manifest, or a manifest describes something that is not exported. */
export class ManifestCoverageError extends ManifestError { }

/** A manifest refers to an example file that does not exist. */
export class MissingExampleError extends ManifestError { }
