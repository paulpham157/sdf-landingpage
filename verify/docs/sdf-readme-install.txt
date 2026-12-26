```bash
go install github.com/paulpham157/sdf/cmd/sdf@main
sdf install
sdf start
sdf status
```

On macOS and Linux, `sdf start` runs the receiver in the background.
`sdf status` shows whether it is running. Stop it with `sdf stop`.
`sdf serve` is the foreground command, for people developing SDF.
On Windows, `sdf start`, `sdf status`, and `sdf stop` fail. Use `sdf serve`.
