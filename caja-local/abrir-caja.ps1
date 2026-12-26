
$ErrorActionPreference = "Stop"

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.ComponentModel;

public class Caja
{
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct Documento
    {
        public string Nombre;
        public string Archivo;
        public string Tipo;
    }

    [DllImport("winspool.drv", EntryPoint = "OpenPrinterW",
        CharSet = CharSet.Unicode, ExactSpelling = true, SetLastError = true)]
    static extern bool OpenPrinter(
        string nombre, out IntPtr impresora, IntPtr opciones);

    [DllImport("winspool.drv", EntryPoint = "StartDocPrinterW",
        CharSet = CharSet.Unicode, ExactSpelling = true, SetLastError = true)]
    static extern uint StartDocPrinter(
        IntPtr impresora, int nivel, ref Documento documento);

    [DllImport("winspool.drv", SetLastError = true)]
    static extern bool WritePrinter(
        IntPtr impresora, byte[] datos, int cantidad, out int escritos);

    [DllImport("winspool.drv", SetLastError = true)]
    static extern bool EndDocPrinter(IntPtr impresora);

    [DllImport("winspool.drv", SetLastError = true)]
    static extern bool AbortPrinter(IntPtr impresora);

    [DllImport("winspool.drv", SetLastError = true)]
    static extern bool ClosePrinter(IntPtr impresora);

    public static void Abrir(string nombre)
    {
        IntPtr impresora;

        if (!OpenPrinter(nombre, out impresora, IntPtr.Zero))
            throw new Win32Exception();

        bool iniciado = false;

        try
        {
            Documento documento = new Documento();
            documento.Nombre = "Abrir caja";
            documento.Tipo = "RAW";

            if (StartDocPrinter(impresora, 1, ref documento) == 0)
                throw new Win32Exception();

            iniciado = true;

            // Comando ESC/POS para abrir la caja
            byte[] comando = { 0x1B, 0x70, 0x00, 0x19, 0xFA };

            int escritos;

            if (!WritePrinter(impresora, comando,
                comando.Length, out escritos))
                throw new Win32Exception();

            if (escritos != comando.Length)
                throw new Exception("Comando incompleto");

            if (!EndDocPrinter(impresora))
                throw new Win32Exception();

            iniciado = false;
        }
        finally
        {
            if (iniciado)
                AbortPrinter(impresora);

            ClosePrinter(impresora);
        }
    }
}
'@

[Caja]::Abrir("POS-80")

Write-Output "Comando enviado correctamente"
