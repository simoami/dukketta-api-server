
## Create ConfigMap for service data

```
kubectl apply -f configmap.yaml
```

To verify:
```
kubectl get configmaps service-config -o yaml
```

Create a static IP:

```
gcloud compute addresses create dukketta-app-static-ip --global
```

Then add the ingress:
```
kubectl apply -f ingress.yaml
```
