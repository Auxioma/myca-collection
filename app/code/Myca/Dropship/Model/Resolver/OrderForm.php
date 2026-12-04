<?php

declare(strict_types=1);

namespace Myca\Dropship\Model\Resolver;

use Magento\Framework\App\Area;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Store\Model\App\Emulation;
use Magento\Store\Model\StoreManagerInterface;
use Myca\Dropship\ViewModel\OrderForm as Form;
use Myca\Partner\Model\GraphQl\PartnerAccess;

/**
 * Query.mycaPartnerOrderForm : écran M17 (modèles commandables, commande en cours, conditions, pays desservis).
 */
class OrderForm implements ResolverInterface
{
    public function __construct(
        private readonly PartnerAccess $access,
        private readonly Form $form,
        private readonly StateFormatter $stateFormatter,
        private readonly Emulation $emulation,
        private readonly StoreManagerInterface $storeManager
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->access->requireActivePartner($context);
        try {
            $fields = $info->getFieldSelection(1);
            $models = [];
            if (isset($fields['models'])) {
                // Images : thème de la vitrine (l'aire graphql n'a pas de thème, d'où des vignettes vides).
                $this->emulation->startEnvironmentEmulation((int) $this->storeManager->getStore()->getId(), Area::AREA_FRONTEND, true);
                try {
                    $described = $this->form->getModels();
                } finally {
                    $this->emulation->stopEnvironmentEmulation();
                }
                foreach ($described as $model) {
                    $stock = [];
                    foreach ($model['stock'] as $colorId => $sizes) {
                        foreach ($sizes as $sizeId => $qty) {
                            $stock[] = ['color_id' => (int) $colorId, 'size_id' => (int) $sizeId, 'qty' => (int) $qty];
                        }
                    }
                    $model['stock'] = $stock;
                    $models[] = $model;
                }
            }
            $countries = [];
            foreach ($this->form->getServedCountries() as $code => $name) {
                $countries[] = ['code' => $code, 'name' => $name];
            }

            return [
                'state' => $this->stateFormatter->format($this->form->getState()),
                'models' => $models,
                'conditions' => $this->form->getConditions(),
                'countries' => $countries,
                'boutique_address' => $this->form->getBoutiqueAddress(),
            ];
        } catch (LocalizedException $e) {
            throw new GraphQlInputException(__($e->getMessage()));
        }
    }
}
