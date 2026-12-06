#!/bin/bash
trap 'kill 0' EXIT
kubectl -n objetivos port-forward svc/backend 3001:3001 &
kubectl -n objetivos port-forward svc/frontend 3000:3000 &
echo "Sistema em http://localhost:3000 (Ctrl+C para encerrar)"
wait
