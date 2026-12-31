# Per-Device Traffic Accounting (Read-Only Counter Integration)

Carbon Edge tries `nlbwmon` first on each sample and follows its configured collection interval (typically 30 seconds). When `nlbwmon` is absent or unavailable, it falls back to read-only named `nftables` counters if present.

## Optional `nftables` Fallback Configuration

Carbon Edge never creates firewall rules, modifies NAT/routing, or alters hardware/software flow offloading automatically. If you want per-device speed estimates without `nlbwmon`, define two named counters per host in `table inet carbon_acct` (`carbon_up_<12hexmac>` and `carbon_down_<12hexmac>`):

```nft
table inet carbon_acct {
    counter carbon_up_001122334455 { }
    counter carbon_down_001122334455 { }

    chain forward {
        type filter hook forward priority 10; policy accept;
        ip saddr 192.168.1.100 counter name carbon_up_001122334455
        ip daddr 192.168.1.100 counter name carbon_down_001122334455
        ip6 saddr fd00::100 counter name carbon_up_001122334455
        ip6 daddr fd00::100 counter name carbon_down_001122334455
    }
}
```

Save to `/etc/carbon-acct.nft`, validate with `nft -c -f /etc/carbon-acct.nft`, load with `nft -f /etc/carbon-acct.nft`, and verify JSON output via `nft -j list counters table inet carbon_acct` (`nftables-json` package required).

## Accounting Boundaries

- The example measures traffic traversing the `forward` hook (including routed inter-VLAN traffic unless constrained to your WAN interface).
- Software/hardware flow offloading bypasses `forward` accounting for offloaded flows.
- Devices without both counters show `—`; missing counters never fabricate speeds or alter totals from `nlbwmon`.
