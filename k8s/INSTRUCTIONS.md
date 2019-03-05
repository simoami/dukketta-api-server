
## Create ConfigMap for service data

```
kubectl apply -f configmap.yaml
```

To verify:
```
kubectl get configmaps service-config -o yaml
```