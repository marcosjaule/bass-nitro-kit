// Herramienta de prueba MIDI con la POD Express.
// Uso:  swift midi.swift escuchar <segundos>
//       swift midi.swift enviar "<bytes hex>" [segundos a escuchar después]
import CoreMIDI
import Foundation

func nombre(_ o: MIDIObjectRef) -> String {
    var s: Unmanaged<CFString>?; MIDIObjectGetStringProperty(o, kMIDIPropertyDisplayName, &s)
    return (s?.takeRetainedValue() as String?) ?? "?"
}
func buscar(_ n: Int, _ get: (Int) -> MIDIEndpointRef) -> MIDIEndpointRef? {
    for i in 0..<n { let e = get(i); if nombre(e).contains("POD Express") { return e } }
    return nil
}
let args = CommandLine.arguments
guard args.count >= 3 else { print("uso: escuchar <seg> | enviar \"F0 ...\" [seg]"); exit(1) }
guard let fuente = buscar(MIDIGetNumberOfSources(), { MIDIGetSource($0) }),
      let destino = buscar(MIDIGetNumberOfDestinations(), { MIDIGetDestination($0) }) else { print("No encuentro la POD Express"); exit(2) }

var cliente = MIDIClientRef(); MIDIClientCreate("prueba-pod" as CFString, nil, nil, &cliente)
let t0 = Date()
var entrada = MIDIPortRef()
MIDIInputPortCreateWithProtocol(cliente, "in" as CFString, ._1_0, &entrada) { lista, _ in
    // Convertimos los paquetes UMP a bytes MIDI 1.0 para leerlos fácil
    let l = lista.pointee
    var p = l.packet
    for _ in 0..<l.numPackets {
        let palabras = withUnsafeBytes(of: p.words) { Array($0.bindMemory(to: UInt32.self).prefix(Int(p.wordCount))) }
        var i = 0; var bytes: [UInt8] = []
        while i < palabras.count {
            let w = palabras[i]; let tipo = w >> 28
            if tipo == 0x2 { // mensaje de canal MIDI 1.0
                bytes += [UInt8((w >> 16) & 0xFF), UInt8((w >> 8) & 0xFF), UInt8(w & 0xFF)]
                if (bytes[bytes.count-3] & 0xF0) == 0xC0 || (bytes[bytes.count-3] & 0xF0) == 0xD0 { bytes.removeLast() }
                i += 1
            } else if tipo == 0x3 && i + 1 < palabras.count { // sysex de 7 bits
                let estado = (w >> 20) & 0xF, n = Int((w >> 16) & 0xF)
                let datos = [UInt8((w >> 8) & 0xFF), UInt8(w & 0xFF), UInt8(palabras[i+1] >> 24), UInt8((palabras[i+1] >> 16) & 0xFF), UInt8((palabras[i+1] >> 8) & 0xFF), UInt8(palabras[i+1] & 0xFF)]
                if estado == 0 || estado == 1 { bytes.append(0xF0) }
                bytes += datos.prefix(n)
                if estado == 0 || estado == 3 { bytes.append(0xF7) }
                i += 2
            } else { i += 1 }
        }
        let txt = bytes.map { String(format: "%02X", $0) }.joined(separator: " ")
        print(String(format: "[%6.2f s] ", Date().timeIntervalSince(t0)) + txt)
        fflush(stdout)
        p = MIDIEventPacketNext(&p).pointee
    }
}
MIDIPortConnectSource(entrada, fuente, nil)

var segundos = 5.0
if args[1] == "enviar" {
    let bytes = args[2].split(separator: " ").compactMap { UInt8($0, radix: 16) }
    var salida = MIDIPortRef(); MIDIOutputPortCreate(cliente, "out" as CFString, &salida)
    var lista = MIDIPacketList(); let p = MIDIPacketListInit(&lista)
    _ = MIDIPacketListAdd(&lista, MemoryLayout<MIDIPacketList>.size, p, 0, bytes.count, bytes)
    MIDISend(salida, destino, &lista)
    print("→ enviado: " + bytes.map { String(format: "%02X", $0) }.joined(separator: " "))
    if args.count > 3 { segundos = Double(args[3]) ?? 3 }
} else { segundos = Double(args[2]) ?? 10 }
print("escuchando \(Int(segundos)) s…"); fflush(stdout)
RunLoop.main.run(until: Date().addingTimeInterval(segundos))
print("fin")
