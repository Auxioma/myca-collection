<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Model;

/**
 * « Exporter les ventes (CSV) » : lignes de la boutique, séparateur point-virgule (Excel français), BOM UTF-8.
 */
class SalesCsv
{
    public const FILENAME = 'mes-ventes-myca.csv';

    public function __construct(private readonly SalesData $salesData)
    {
    }

    public function build(int $partnerId): string
    {
        $sources = [
            SalesData::SOURCE_ORDER => 'déclaré (commande)',
            SalesData::SOURCE_PRICE_LIST => 'grille boutique',
            SalesData::SOURCE_PUBLIC => 'estimé (prix public)',
        ];
        $rows = [['Date', 'Commande', 'Modèle', 'Quantité', 'Achat MYCA HT (port inclus)', 'Vente HT', 'Origine du prix', 'Marge estimée HT']];
        foreach ($this->salesData->getLines($partnerId) as $line) {
            $rows[] = [
                date('d/m/Y', $line['time']),
                $line['order_increment_id'],
                $line['name'],
                $this->number($line['qty']),
                $this->number($line['cost']),
                $line['sale'] === null ? '' : $this->number($line['sale']),
                $line['source'] === null ? 'non déclaré' : $sources[$line['source']],
                $line['sale'] === null ? '' : $this->number($line['sale'] - $line['cost']),
            ];
        }
        $csv = "\u{FEFF}";
        foreach ($rows as $row) {
            $csv .= implode(';', array_map(static fn ($cell) => '"' . str_replace('"', '""', (string) $cell) . '"', $row)) . "\r\n";
        }

        return $csv;
    }

    private function number(float $value): string
    {
        return number_format($value, 2, ',', '');
    }
}
