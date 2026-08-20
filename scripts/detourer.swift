import Foundation
import Vision
import CoreImage
import AppKit

// Détourage du sujet via Vision (macOS 14+), sans dépendance externe.
let args = CommandLine.arguments
guard args.count == 3 else {
    FileHandle.standardError.write("usage: detourer <entree> <sortie.png>\n".data(using: .utf8)!)
    exit(1)
}
let entree = URL(fileURLWithPath: args[1])
let sortie = URL(fileURLWithPath: args[2])

let handler = VNImageRequestHandler(url: entree, options: [:])
let requete = VNGenerateForegroundInstanceMaskRequest()

do {
    try handler.perform([requete])
    guard let resultat = requete.results?.first else {
        FileHandle.standardError.write("aucun sujet detecte\n".data(using: .utf8)!)
        exit(2)
    }
    let buffer = try resultat.generateMaskedImage(
        ofInstances: resultat.allInstances,
        from: handler,
        croppedToInstancesExtent: false
    )
    let ciImage = CIImage(cvPixelBuffer: buffer)
    let contexte = CIContext()
    guard let png = contexte.pngRepresentation(
        of: ciImage,
        format: .RGBA8,
        colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!
    ) else {
        FileHandle.standardError.write("encodage png impossible\n".data(using: .utf8)!)
        exit(3)
    }
    try png.write(to: sortie)
    print("  sujet detoure -> \(sortie.path)")
} catch {
    FileHandle.standardError.write("erreur: \(error)\n".data(using: .utf8)!)
    exit(4)
}
