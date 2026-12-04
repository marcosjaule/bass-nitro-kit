// Lista los dispositivos y puertos MIDI que ve la Mac (CoreMIDI).
import CoreMIDI
func nombre(_ o: MIDIObjectRef) -> String {
    var s: Unmanaged<CFString>?
    MIDIObjectGetStringProperty(o, kMIDIPropertyDisplayName, &s)
    return (s?.takeRetainedValue() as String?) ?? "?"
}
print("Dispositivos:")
for i in 0..<MIDIGetNumberOfDevices() {
    let d = MIDIGetDevice(i)
    var offline: Int32 = 0; MIDIObjectGetIntegerProperty(d, kMIDIPropertyOffline, &offline)
    print("  - \(nombre(d))\(offline != 0 ? " (desconectado)" : "")")
}
print("Entradas (la POD → Mac):")
for i in 0..<MIDIGetNumberOfSources() { print("  - \(nombre(MIDIGetSource(i)))") }
print("Salidas (Mac → la POD):")
for i in 0..<MIDIGetNumberOfDestinations() { print("  - \(nombre(MIDIGetDestination(i)))") }
