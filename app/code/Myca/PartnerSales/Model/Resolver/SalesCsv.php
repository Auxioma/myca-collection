<?php

declare(strict_types=1);

namespace Myca\PartnerSales\Model\Resolver;

use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Myca\Partner\Model\GraphQl\PartnerAccess;
use Myca\PartnerSales\Model\SalesCsv as Csv;

/**
 * Query.mycaPartnerSalesCsv : contenu de l'export CSV des ventes (le front le sert en téléchargement).
 */
class SalesCsv implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly Csv $csv
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $partner = $this->access->requireActivePartner($context);

        return ['filename' => Csv::FILENAME, 'content' => $this->csv->build((int) $partner->getId())];
    }
}
