//go:build windows

// MEDTALENT PRO - portable Windows launcher for the fully embedded offline catalog.
// All physician data and portrait images are compiled into this exe at build time.
package main

import (
    _ "embed"
    "crypto/sha256"
    "fmt"
    "os"
    "path/filepath"
    "syscall"
    "unsafe"
)

//go:embed index.html
var catalogHTML []byte

func main() {
    base, err := os.UserConfigDir()
    if err != nil || base == "" {
        base = os.TempDir()
    }
    dir := filepath.Join(base, "MEDTALENT_PRO")
    if err := os.MkdirAll(dir, 0700); err != nil {
        fail("Cannot create folder: " + err.Error())
    }
    target := filepath.Join(dir, "MEDTALENT_PRO_OFFLINE.html")
    old, err := os.ReadFile(target)
    if err != nil || sha256.Sum256(old) != sha256.Sum256(catalogHTML) {
        f, err := os.CreateTemp(dir, "medtalent-*.html")
        if err != nil { fail("Cannot save catalog: " + err.Error()) }
        temp := f.Name()
        _, writeErr := f.Write(catalogHTML)
        closeErr := f.Close()
        if writeErr != nil || closeErr != nil {
            _ = os.Remove(temp)
            fail("Cannot write catalog HTML")
        }
        _ = os.Remove(target)
        if err := os.Rename(temp, target); err != nil {
            _ = os.Remove(temp)
            fail("Cannot place the catalog: " + err.Error())
        }
    }

    // GitHub's Windows runner tests extraction of this exact embedded HTML.
    if len(os.Args) > 1 && os.Args[1] == "--self-test" {
        if _, err := os.Stat(target); err != nil { os.Exit(2) }
        return
    }
    if err := openFile(target); err != nil {
        fail(fmt.Sprintf("Cannot open default browser: %v\n\nOpen manually:\n%s", err, target))
    }
}

func openFile(path string) error {
    proc := syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
    verb, err := syscall.UTF16PtrFromString("open")
    if err != nil { return err }
    filename, err := syscall.UTF16PtrFromString(path)
    if err != nil { return err }
    ret, _, callErr := proc.Call(0, uintptr(unsafe.Pointer(verb)),
        uintptr(unsafe.Pointer(filename)), 0, 0, 1)
    if ret <= 32 { return fmt.Errorf("ShellExecuteW returned %d: %v", ret, callErr) }
    return nil
}

func fail(message string) {
    p := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")
    title, _ := syscall.UTF16PtrFromString("MEDTALENT PRO")
    body, _ := syscall.UTF16PtrFromString(message)
    p.Call(0, uintptr(unsafe.Pointer(body)), uintptr(unsafe.Pointer(title)), 0x10)
    os.Exit(1)
}
